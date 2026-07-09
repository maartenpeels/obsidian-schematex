import { describe, it, expect } from "vitest";
import { serializeSvg } from "../src/export/export-svg";

const SVG_NS = "http://www.w3.org/2000/svg";

function makeSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg") as unknown as SVGSVGElement;
  svg.setAttribute("viewBox", "0 0 100 50");
  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("width", "100");
  rect.setAttribute("height", "50");
  svg.appendChild(rect);
  return svg;
}

describe("serializeSvg", () => {
  it("produces a standalone SVG document with namespaces and xml prolog", () => {
    const out = serializeSvg(makeSvg());
    expect(out.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(out).toContain(`xmlns="${SVG_NS}"`);
    expect(out).toContain("viewBox");
    expect(out).toContain("<rect");
  });

  it("does not mutate the source element", () => {
    const svg = makeSvg();
    expect(svg.getAttribute("xmlns")).toBeNull();
    serializeSvg(svg);
    expect(svg.getAttribute("xmlns")).toBeNull();
  });
});
