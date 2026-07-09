import { describe, it, expect, vi, beforeEach } from "vitest";
import type { SchematexDiagnostic, SchematexRenderResult } from "schematex";

// schematex only exists as a real dependency at build time; mock its result API.
vi.mock("schematex", () => ({ renderResult: vi.fn() }));
import { renderResult } from "schematex";
import {
  renderDiagram,
  parseSvg,
  buildErrorBlock,
  buildWarningBadge,
} from "../src/render/render-diagram";

const mockRender = vi.mocked(renderResult);
const VALID_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60"><rect/></svg>';

function result(r: SchematexRenderResult): void {
  mockRender.mockReturnValue(r);
}

function diag(overrides: Partial<SchematexDiagnostic> & { message: string }): SchematexDiagnostic {
  return {
    severity: "error",
    code: "test",
    fatal: overrides.severity !== "warning",
    ...overrides,
  };
}

describe("parseSvg", () => {
  it("parses a well-formed SVG string into an svg element", () => {
    const svg = parseSvg(VALID_SVG);
    expect(svg).not.toBeNull();
    expect(svg?.localName.toLowerCase()).toBe("svg");
  });

  it("returns null when the input has no svg root", () => {
    expect(parseSvg("<div>hello</div>")).toBeNull();
    expect(parseSvg("just text")).toBeNull();
    expect(parseSvg("")).toBeNull();
  });
});

describe("renderDiagram", () => {
  beforeEach(() => mockRender.mockReset());

  it("returns a diagram with no warnings for valid input", () => {
    result({ ok: true, status: "valid", type: "genogram", svg: VALID_SVG, diagnostics: [] });
    const outcome = renderDiagram("genogram", { theme: "default" });
    expect(outcome.kind).toBe("diagram");
    if (outcome.kind !== "diagram") throw new Error("expected diagram");
    expect(outcome.svg.localName.toLowerCase()).toBe("svg");
    expect(outcome.warnings).toHaveLength(0);
  });

  it("surfaces warnings for a partial result", () => {
    const diagnostics = [diag({ severity: "warning", message: "loose edge" })];
    result({ ok: true, status: "partial", type: "genogram", svg: VALID_SVG, diagnostics });
    const outcome = renderDiagram("genogram", { theme: "default" });
    expect(outcome.kind).toBe("diagram");
    if (outcome.kind !== "diagram") throw new Error("expected diagram");
    expect(outcome.warnings).toEqual(diagnostics);
  });

  it("returns an error for invalid input", () => {
    const diagnostics = [diag({ severity: "error", message: "syntax", line: 2 })];
    result({ ok: false, status: "invalid", type: null, svg: VALID_SVG, diagnostics });
    const outcome = renderDiagram("bogus", { theme: "default" });
    expect(outcome.kind).toBe("error");
    if (outcome.kind !== "error") throw new Error("expected error");
    expect(outcome.diagnostics).toEqual(diagnostics);
  });

  it("falls back to an error when the SVG string has no svg root", () => {
    result({ ok: true, status: "valid", type: "genogram", svg: "<div>oops</div>", diagnostics: [] });
    const outcome = renderDiagram("genogram", { theme: "default" });
    expect(outcome.kind).toBe("error");
  });
});

describe("buildErrorBlock", () => {
  it("renders a header, copy button and diagnostics body", () => {
    const el = buildErrorBlock("genogram bad", [
      diag({ severity: "error", message: "unexpected token", line: 1, column: 3 }),
    ]);
    expect(el.className).toBe("schematex-error");
    expect(el.querySelector("strong")?.textContent).toContain("Schematex error");
    expect(el.querySelector(".schematex-copy-btn")).not.toBeNull();
    expect(el.querySelector("pre")?.textContent).toBe("1:3 unexpected token");
  });
});

describe("buildWarningBadge", () => {
  it("summarises the warning count and tooltips the detail", () => {
    const el = buildWarningBadge([
      diag({ severity: "warning", message: "a" }),
      diag({ severity: "warning", message: "b" }),
    ]);
    expect(el.className).toBe("schematex-warning");
    expect(el.textContent).toContain("2 warnings");
    expect(el.title).toBe("a\nb");
  });
});
