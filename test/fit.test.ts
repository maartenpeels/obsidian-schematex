import { describe, it, expect } from "vitest";
import { computeFit } from "../src/viewport/fit";

const base = { intrinsicWidth: 800, intrinsicHeight: 400, maxHeight: 500 };

describe("computeFit", () => {
  it("fit-contain downscales a wide diagram to the container width", () => {
    const r = computeFit({ ...base, containerWidth: 400, fitMode: "fit-contain" });
    expect(r.scale).toBeCloseTo(0.5);
    expect(r.contentWidth).toBeCloseTo(400);
    expect(r.contentHeight).toBeCloseTo(200);
    expect(r.viewportHeight).toBeCloseTo(200);
  });

  it("fit-contain never upscales beyond natural size", () => {
    const r = computeFit({ ...base, containerWidth: 4000, fitMode: "fit-contain" });
    expect(r.scale).toBe(1);
    expect(r.viewportHeight).toBeCloseTo(400);
  });

  it("fit-contain is also bounded by maxHeight", () => {
    // Tall diagram: height, not width, is the binding constraint.
    const r = computeFit({
      intrinsicWidth: 400,
      intrinsicHeight: 2000,
      maxHeight: 500,
      containerWidth: 400,
      fitMode: "fit-contain",
    });
    expect(r.scale).toBeCloseTo(0.25); // 500 / 2000
    expect(r.contentHeight).toBeCloseTo(500);
    expect(r.viewportHeight).toBeCloseTo(500);
  });

  it("fit-width fills width and caps the viewport at maxHeight", () => {
    const r = computeFit({
      intrinsicWidth: 400,
      intrinsicHeight: 2000,
      maxHeight: 500,
      containerWidth: 400,
      fitMode: "fit-width",
    });
    expect(r.scale).toBe(1); // width already matches; no upscale
    expect(r.contentHeight).toBeCloseTo(2000);
    expect(r.viewportHeight).toBe(500); // taller content stays pannable
  });

  it("actual-size renders 1:1 and caps the viewport at maxHeight", () => {
    const r = computeFit({ ...base, intrinsicHeight: 900, containerWidth: 200, fitMode: "actual-size" });
    expect(r.scale).toBe(1);
    expect(r.contentWidth).toBe(800);
    expect(r.viewportHeight).toBe(500);
  });

  it("degrades gracefully for zero-sized input", () => {
    const r = computeFit({
      intrinsicWidth: 0,
      intrinsicHeight: 0,
      maxHeight: 500,
      containerWidth: 400,
      fitMode: "fit-contain",
    });
    expect(r.scale).toBe(1);
    expect(r.viewportHeight).toBe(500);
  });

  it("falls back to intrinsic width when the container has no width yet", () => {
    const r = computeFit({ ...base, containerWidth: 0, fitMode: "fit-contain" });
    expect(r.scale).toBe(1);
  });

  it("allowUpscale lets fit-contain scale past intrinsic size to fill the container", () => {
    const r = computeFit({
      intrinsicWidth: 200,
      intrinsicHeight: 100,
      maxHeight: 800,
      containerWidth: 1000,
      fitMode: "fit-contain",
      allowUpscale: true,
    });
    // Container is 1000x800 for a 200x100 diagram → widthScale=5, heightScale=8;
    // fit-contain picks the smaller so both dimensions fit.
    expect(r.scale).toBe(5);
    expect(r.contentWidth).toBe(1000);
    expect(r.contentHeight).toBe(500);
    expect(r.viewportHeight).toBe(800);
  });
});
