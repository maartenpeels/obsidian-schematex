import { describe, it, expect, beforeEach } from "vitest";
import { DiagramViewport } from "../src/viewport/diagram-viewport";
import { DEFAULT_SETTINGS } from "../src/settings/settings";

function makeSvg(): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 120 60");
  return svg;
}

function mount(attached: boolean): { container: HTMLElement; viewport: DiagramViewport } {
  const container = document.createElement("div");
  if (attached) document.body.appendChild(container);
  const viewport = new DiagramViewport(container, makeSvg(), {
    settings: { ...DEFAULT_SETTINGS },
    exportBaseName: "test",
  });
  viewport.mount();
  return { container, viewport };
}

describe("DiagramViewport", () => {
  beforeEach(() => document.body.replaceChildren());

  it("mounts synchronously on an attached container", async () => {
    const { container } = mount(true);
    expect(container.querySelector(".schematex-viewport")).not.toBeNull();
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    expect(
      container.querySelector<HTMLElement>(".schematex-content")?.style.transform,
    ).toMatch(/translate3d/);
  });

  it("mounts synchronously on a detached container", () => {
    // Reading view builds the block subtree before attaching it.
    const { container, viewport } = mount(false);
    expect(container.querySelector(".schematex-viewport")).not.toBeNull();
    document.body.appendChild(container);
    viewport.destroy();
  });

  it("removes its subtree on destroy", () => {
    const { container, viewport } = mount(true);
    viewport.destroy();
    expect(container.childElementCount).toBe(0);
  });

  it("refit() rescales to the current container width", async () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientWidth", { configurable: true, value: 60 });
    document.body.appendChild(container);

    const viewport = new DiagramViewport(container, makeSvg(), {
      settings: { ...DEFAULT_SETTINGS },
      exportBaseName: "test",
    });
    viewport.mount();
    await new Promise((r) => requestAnimationFrame(() => r(null)));

    const content = container.querySelector<HTMLElement>(".schematex-content")!;
    // Diagram intrinsic is 120x60; at containerWidth=60, fit-contain → scale 0.5.
    expect(content.style.width).toBe("60px");

    Object.defineProperty(container, "clientWidth", { configurable: true, value: 240 });
    viewport.refit();
    await new Promise((r) => requestAnimationFrame(() => r(null)));

    // Now container is wide enough for actual size; fit clamps upscale at 1.
    expect(content.style.width).toBe("120px");
  });
});
