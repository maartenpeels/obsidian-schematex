import { describe, it, expect, beforeEach } from "vitest";
import { PanZoomController } from "../src/viewport/pan-zoom-controller";

interface Fixture {
  viewport: HTMLElement;
  content: HTMLElement;
  abort: AbortController;
}

function build(): Fixture {
  const viewport = document.createElement("div");
  const content = document.createElement("div");
  content.style.width = "100px";
  content.style.height = "60px";
  viewport.appendChild(content);
  document.body.appendChild(viewport);
  return { viewport, content, abort: new AbortController() };
}

const OPTS = {
  minScale: 0.1,
  maxScale: 10,
  wheelZoomSensitivity: 0.001,
  onWheelPan: () => true,
};

function nextFrame(): Promise<void> {
  return new Promise((r) => requestAnimationFrame(() => r()));
}

describe("PanZoomController", () => {
  beforeEach(() => document.body.replaceChildren());

  it("applies an identity translate3d on construction", async () => {
    const { viewport, content, abort } = build();
    new PanZoomController(viewport, content, OPTS, abort.signal);
    await nextFrame();
    expect(content.style.transform).toBe("translate3d(0px, 0px, 0)");
    expect(content.style.width).toBe("100px");
    expect(content.style.height).toBe("60px");
  });

  it("pans by updating translate3d on pointer drag", async () => {
    const { viewport, content, abort } = build();
    new PanZoomController(viewport, content, OPTS, abort.signal);

    viewport.dispatchEvent(
      new PointerEvent("pointerdown", { pointerId: 1, button: 0, clientX: 10, clientY: 10 }),
    );
    viewport.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 1, clientX: 60, clientY: 40 }),
    );
    await nextFrame();
    expect(content.style.transform).toBe("translate3d(50px, 30px, 0)");
  });

  it("does not start a drag when the pointerdown target is inside the toolbar", async () => {
    const { viewport, content, abort } = build();
    const toolbar = document.createElement("div");
    toolbar.className = "schematex-toolbar";
    const btn = document.createElement("button");
    toolbar.appendChild(btn);
    viewport.appendChild(toolbar);

    new PanZoomController(viewport, content, OPTS, abort.signal);

    btn.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        button: 0,
        clientX: 10,
        clientY: 10,
        bubbles: true,
      }),
    );
    viewport.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 1, clientX: 60, clientY: 40 }),
    );
    await nextFrame();
    expect(content.style.transform).toBe("translate3d(0px, 0px, 0)");
  });

  it("zoomBy scales content pixel dimensions (no CSS scale)", async () => {
    const { viewport, content, abort } = build();
    const controller = new PanZoomController(viewport, content, OPTS, abort.signal);
    controller.zoomBy(2);
    await nextFrame();
    expect(content.style.width).toBe("200px");
    expect(content.style.height).toBe("120px");
    expect(content.style.transform).not.toMatch(/scale/);
  });

  it("reset restores the base dimensions", async () => {
    const { viewport, content, abort } = build();
    const controller = new PanZoomController(viewport, content, OPTS, abort.signal);
    controller.zoomBy(2);
    controller.reset();
    await nextFrame();
    expect(content.style.width).toBe("100px");
    expect(content.style.height).toBe("60px");
    expect(content.style.transform).toBe("translate3d(0px, 0px, 0)");
  });

  it("toggles the is-grabbing class across a drag", async () => {
    const { viewport, content, abort } = build();
    new PanZoomController(viewport, content, OPTS, abort.signal);

    viewport.dispatchEvent(
      new PointerEvent("pointerdown", { pointerId: 1, button: 0, clientX: 10, clientY: 10 }),
    );
    expect(viewport.classList.contains("is-grabbing")).toBe(true);

    viewport.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1 }));
    expect(viewport.classList.contains("is-grabbing")).toBe(false);
  });
});
