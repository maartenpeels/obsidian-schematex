import { App, MarkdownRenderChild } from "obsidian";
import type { SchematexSettings } from "./settings/settings";
import { buildConfig } from "./render/build-config";
import { renderDiagram, buildErrorBlock, buildWarningBadge } from "./render/render-diagram";
import { isDarkMode } from "./render/theme";
import { detectDiagramType, exportBaseName } from "./render/detect-type";
import { DiagramViewport } from "./viewport/diagram-viewport";
import { FullscreenModal } from "./fullscreen/fullscreen-modal";

/**
 * Ties a single ` ```schematex ` code block to Obsidian's block lifecycle.
 *
 * Added via `ctx.addChild`, so Obsidian calls {@link onload}/{@link onunload}
 * as the block enters and leaves the DOM — meaning the viewport (and its
 * listeners/panzoom instance) is always torn down. This is what makes the old
 * plugin's leaked-listener bug structurally impossible here.
 */
export class DiagramRenderChild extends MarkdownRenderChild {
  private viewport?: DiagramViewport;

  constructor(
    containerEl: HTMLElement,
    private readonly app: App,
    private readonly source: string,
    private readonly getSettings: () => SchematexSettings,
  ) {
    super(containerEl);
  }

  onload(): void {
    this.renderInto();
  }

  onunload(): void {
    this.teardown();
  }

  /** Re-render in place, e.g. after a theme change or settings update. */
  rerender(): void {
    this.teardown();
    this.renderInto();
  }

  private renderInto(): void {
    const settings = this.getSettings();
    const wrapper = this.containerEl;
    wrapper.replaceChildren();
    wrapper.classList.add("schematex-diagram");
    wrapper.setAttribute("data-diagram-type", detectDiagramType(this.source));

    const doc = this.containerEl.ownerDocument;
    const outcome = renderDiagram(this.source, buildConfig(settings, isDarkMode(doc)), doc);

    if (outcome.kind === "error") {
      wrapper.appendChild(buildErrorBlock(this.source, outcome.diagnostics, doc));
      return;
    }

    const { svg } = outcome;
    const base = exportBaseName(this.source);
    this.viewport = new DiagramViewport(wrapper, svg, {
      settings,
      exportBaseName: base,
      onFullscreen: () => new FullscreenModal(this.app, svg, settings, base).open(),
    });
    this.viewport.mount();

    if (outcome.warnings.length > 0) {
      wrapper.appendChild(buildWarningBadge(outcome.warnings, doc));
    }
  }

  private teardown(): void {
    this.viewport?.destroy();
    this.viewport = undefined;
    this.containerEl.replaceChildren();
  }
}
