import type { SchematexSettings } from "../settings/settings";
import { computeFit } from "./fit";
import { intrinsicSize } from "./intrinsic-size";
import { PanZoomController } from "./pan-zoom-controller";
import { buildToolbar, type ToolbarAction } from "./toolbar";
import { openExportMenu } from "../export/export-menu";

const MIN_SCALE = 0.2;
const MAX_SCALE = 10;
const ZOOM_STEP = 1.5;
const WHEEL_ZOOM_SENSITIVITY = 0.005;

export interface DiagramViewportOptions {
  settings: SchematexSettings;
  exportBaseName: string;
  onFullscreen?: () => void;
  /** When true, the viewport fills the container's full height and may upscale
   *  the diagram past its intrinsic size. Used by the fullscreen modal. */
  fillContainer?: boolean;
}

export class DiagramViewport {
  private root?: HTMLElement;
  private content?: HTMLElement;
  private controller?: PanZoomController;
  private resizeObserver?: ResizeObserver;
  private readonly abort = new AbortController();
  private readonly intrinsic: { width: number; height: number };

  constructor(
    private readonly container: HTMLElement,
    private readonly svg: SVGSVGElement,
    private readonly options: DiagramViewportOptions,
  ) {
    this.intrinsic = intrinsicSize(svg);
  }

  mount(): void {
    const { root, content } = this.buildDom();
    this.container.appendChild(root);
    this.root = root;
    this.content = content;

    this.applyFit();

    this.controller = new PanZoomController(
      root,
      content,
      {
        minScale: MIN_SCALE,
        maxScale: MAX_SCALE,
        wheelZoomSensitivity: WHEEL_ZOOM_SENSITIVITY,
        onWheelPan: () => this.options.settings.scrollBehavior === "zoom-needs-modifier",
      },
      this.abort.signal,
    );

    const { zoomControls } = this.options.settings;
    if (zoomControls !== "never") {
      root.appendChild(
        buildToolbar(this.toolbarActions(), zoomControls === "always", this.container.ownerDocument),
      );
    }

    this.observeResize();
  }

  destroy(): void {
    this.abort.abort();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.controller = undefined;
    this.root?.remove();
    this.root = undefined;
    this.content = undefined;
  }

  refit(): void {
    this.applyFit();
  }

  private buildDom(): { root: HTMLElement; content: HTMLElement } {
    const doc = this.container.ownerDocument;
    const root = doc.createElement("div");
    root.className = "schematex-viewport";

    const content = doc.createElement("div");
    content.className = "schematex-content";

    this.svg.removeAttribute("width");
    this.svg.removeAttribute("height");
    this.svg.classList.add("schematex-svg");

    content.appendChild(this.svg);
    root.appendChild(content);
    return { root, content };
  }

  private applyFit(): void {
    if (!this.root || !this.content) return;
    const { settings, fillContainer = false } = this.options;

    const maxHeight = fillContainer
      ? this.container.clientHeight || settings.maxHeight
      : settings.maxHeight;

    const fit = computeFit({
      intrinsicWidth: this.intrinsic.width,
      intrinsicHeight: this.intrinsic.height,
      containerWidth: this.container.clientWidth || 0,
      maxHeight,
      fitMode: settings.fitMode,
      allowUpscale: fillContainer,
    });

    if (!fillContainer) {
      this.root.style.height = `${fit.viewportHeight}px`;
      const containerWidth = this.container.clientWidth || 0;
      if (containerWidth > 0 && fit.contentWidth < containerWidth) {
        this.root.style.width = `${fit.contentWidth}px`;
      } else {
        this.root.style.removeProperty("width");
      }
    }
    this.controller?.setBaseSize(fit.contentWidth, fit.contentHeight);
    if (!this.controller) {
      this.content.style.width = `${fit.contentWidth}px`;
      this.content.style.height = `${fit.contentHeight}px`;
    }
  }

  private observeResize(): void {
    if (typeof ResizeObserver === "undefined") return;
    this.resizeObserver = new ResizeObserver(() => this.applyFit());
    this.resizeObserver.observe(this.container);
  }

  private toolbarActions(): ToolbarAction[] {
    const { svg, options } = this;
    const actions: ToolbarAction[] = [
      { icon: "zoom-out", label: "Zoom out", onClick: () => this.controller?.zoomBy(1 / ZOOM_STEP) },
      { icon: "zoom-in", label: "Zoom in", onClick: () => this.controller?.zoomBy(ZOOM_STEP) },
      { icon: "scan", label: "Reset view", onClick: () => this.controller?.reset() },
    ];
    if (options.onFullscreen) {
      actions.push({ icon: "expand", label: "Fullscreen", onClick: () => options.onFullscreen?.() });
    }
    actions.push({
      icon: "download",
      label: "Export",
      onClick: (event) => openExportMenu(svg, options.exportBaseName, event),
    });
    return actions;
  }
}
