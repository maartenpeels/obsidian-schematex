import { IDENTITY, translate, zoomAt, type Transform } from "./transform";

export interface PanZoomLimits {
  minScale: number;
  maxScale: number;
}

export interface PanZoomOptions extends PanZoomLimits {
  wheelZoomSensitivity: number;
  onWheelPan: (event: WheelEvent) => boolean;
}

export class PanZoomController {
  private transform: Transform = IDENTITY;
  private drag?: { id: number; startX: number; startY: number; base: Transform };
  private frame?: number;
  private baseWidth: number;
  private baseHeight: number;

  constructor(
    private readonly viewport: HTMLElement,
    private readonly content: HTMLElement,
    private readonly options: PanZoomOptions,
    signal: AbortSignal,
  ) {
    this.baseWidth = parseFloat(content.style.width) || content.clientWidth;
    this.baseHeight = parseFloat(content.style.height) || content.clientHeight;

    this.render();

    viewport.addEventListener("pointerdown", this.onPointerDown, { signal });
    viewport.addEventListener("pointermove", this.onPointerMove, { signal });
    viewport.addEventListener("pointerup", this.onPointerUp, { signal });
    viewport.addEventListener("pointercancel", this.onPointerUp, { signal });
    viewport.addEventListener("wheel", this.onWheel, { passive: false, signal });
    signal.addEventListener("abort", () => this.cancelFrame(), { once: true });
  }

  setBaseSize(width: number, height: number): void {
    if (width === this.baseWidth && height === this.baseHeight) return;
    this.baseWidth = width;
    this.baseHeight = height;
    this.render();
  }

  zoomBy(factor: number): void {
    const rect = this.viewport.getBoundingClientRect();
    const origin =
      rect.width > 0 ? { x: rect.width / 2, y: rect.height / 2 } : { x: 0, y: 0 };
    this.transform = zoomAt(
      this.transform,
      origin,
      factor,
      this.options.minScale,
      this.options.maxScale,
    );
    this.render();
  }

  reset(): void {
    this.transform = IDENTITY;
    this.render();
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest(".schematex-toolbar")) return;

    this.drag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      base: this.transform,
    };
    tryCapture(this.viewport, event.pointerId);
    this.viewport.classList.add("is-grabbing");
    event.preventDefault();
  };

  private onPointerMove = (event: PointerEvent): void => {
    const d = this.drag;
    if (!d || event.pointerId !== d.id) return;
    this.transform = {
      x: d.base.x + (event.clientX - d.startX),
      y: d.base.y + (event.clientY - d.startY),
      scale: d.base.scale,
    };
    this.render();
  };

  private onPointerUp = (event: PointerEvent): void => {
    const d = this.drag;
    if (!d || event.pointerId !== d.id) return;
    tryRelease(this.viewport, event.pointerId);
    this.drag = undefined;
    this.viewport.classList.remove("is-grabbing");
  };

  private onWheel = (event: WheelEvent): void => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      const rect = this.viewport.getBoundingClientRect();
      const factor = Math.exp(-event.deltaY * this.options.wheelZoomSensitivity);
      this.transform = zoomAt(
        this.transform,
        { x: event.clientX - rect.left, y: event.clientY - rect.top },
        factor,
        this.options.minScale,
        this.options.maxScale,
      );
      this.render();
      return;
    }

    if (this.options.onWheelPan(event)) {
      event.preventDefault();
      this.transform = translate(this.transform, -event.deltaX, -event.deltaY);
      this.render();
    }
  };

  private render(): void {
    if (this.frame !== undefined) return;
    const win = this.viewport.ownerDocument.defaultView ?? activeWindow;
    this.frame = win.requestAnimationFrame(() => {
      this.frame = undefined;
      const { x, y, scale } = this.transform;
      this.content.style.width = `${this.baseWidth * scale}px`;
      this.content.style.height = `${this.baseHeight * scale}px`;
      this.content.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  }

  private cancelFrame(): void {
    if (this.frame !== undefined) {
      const win = this.viewport.ownerDocument.defaultView ?? activeWindow;
      win.cancelAnimationFrame(this.frame);
      this.frame = undefined;
    }
  }
}

function tryCapture(el: HTMLElement, id: number): void {
  try {
    el.setPointerCapture(id);
  } catch {
    /* setPointerCapture is not always available (happy-dom, older browsers). */
  }
}

function tryRelease(el: HTMLElement, id: number): void {
  try {
    el.releasePointerCapture(id);
  } catch {
    /* see tryCapture */
  }
}
