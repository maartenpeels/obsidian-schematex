import { describe, it, expect } from "vitest";
import { IDENTITY, translate, zoomAt } from "../src/viewport/transform";

describe("transform", () => {
  it("translate accumulates offsets", () => {
    const t = translate(translate(IDENTITY, 10, 5), -3, 2);
    expect(t).toEqual({ x: 7, y: 7, scale: 1 });
  });

  it("zoomAt keeps the origin point stationary", () => {
    const origin = { x: 100, y: 50 };
    const zoomed = zoomAt(IDENTITY, origin, 2, 0.1, 10);
    expect((origin.x - zoomed.x) / zoomed.scale).toBeCloseTo(origin.x);
    expect((origin.y - zoomed.y) / zoomed.scale).toBeCloseTo(origin.y);
  });

  it("zoomAt clamps to limits", () => {
    const t = zoomAt({ x: 0, y: 0, scale: 5 }, { x: 0, y: 0 }, 10, 0.1, 8);
    expect(t.scale).toBe(8);
  });

  it("zoomAt is a no-op when factor cannot change scale", () => {
    const start = { x: 0, y: 0, scale: 8 };
    const t = zoomAt(start, { x: 100, y: 0 }, 100, 0.1, 8);
    expect(t).toBe(start);
  });
});
