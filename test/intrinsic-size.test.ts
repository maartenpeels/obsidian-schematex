import { describe, it, expect } from "vitest";
import { intrinsicSize } from "../src/viewport/intrinsic-size";

function svg(attrs: Record<string, string>): SVGSVGElement {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

describe("intrinsicSize", () => {
  it("uses viewBox when present", () => {
    expect(intrinsicSize(svg({ viewBox: "0 0 300 150" }))).toEqual({ width: 300, height: 150 });
  });

  it("falls back to width/height attributes when viewBox is missing", () => {
    expect(intrinsicSize(svg({ width: "400", height: "200" }))).toEqual({ width: 400, height: 200 });
  });

  it("falls back to defaults when neither is usable", () => {
    expect(intrinsicSize(svg({}))).toEqual({ width: 800, height: 400 });
  });
});
