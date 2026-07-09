import { describe, it, expect, vi, beforeEach } from "vitest";
import type { SchematexDiagnostic, SchematexRenderResult } from "schematex";

vi.mock("schematex", () => ({ renderResult: vi.fn() }));

import { renderResult } from "schematex";
import { App } from "obsidian";
import { DiagramRenderChild } from "../src/diagram-render-child";
import { DEFAULT_SETTINGS } from "../src/settings/settings";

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

function makeChild(source: string): { child: DiagramRenderChild; el: HTMLElement } {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const child = new DiagramRenderChild(el, new App(), source, () => ({ ...DEFAULT_SETTINGS }));
  return { child, el };
}

describe("DiagramRenderChild", () => {
  beforeEach(() => {
    mockRender.mockReset();
    document.body.replaceChildren();
  });

  it("mounts an SVG in a pan/zoom viewport for a valid diagram", () => {
    result({ ok: true, status: "valid", type: "genogram", svg: VALID_SVG, diagnostics: [] });
    const { child, el } = makeChild("genogram");
    child.onload();

    expect(el.classList.contains("schematex-diagram")).toBe(true);
    expect(el.getAttribute("data-diagram-type")).toBe("genogram");
    expect(el.querySelector(".schematex-viewport")).not.toBeNull();
    expect(el.querySelector("svg")).not.toBeNull();
    expect(el.querySelector(".schematex-error")).toBeNull();
  });

  it("shows a warning badge for a partial diagram", () => {
    result({
      ok: true,
      status: "partial",
      type: "genogram",
      svg: VALID_SVG,
      diagnostics: [diag({ severity: "warning", message: "x" })],
    });
    const { child, el } = makeChild("genogram");
    child.onload();

    expect(el.querySelector("svg")).not.toBeNull();
    expect(el.querySelector(".schematex-warning")).not.toBeNull();
  });

  it("renders a native error block (no viewport) for an invalid diagram", () => {
    result({
      ok: false,
      status: "invalid",
      type: null,
      svg: VALID_SVG,
      diagnostics: [diag({ severity: "error", message: "boom" })],
    });
    const { child, el } = makeChild("nonsense");
    child.onload();

    expect(el.querySelector(".schematex-error")).not.toBeNull();
    expect(el.querySelector(".schematex-viewport")).toBeNull();
    expect(el.querySelector("svg")).toBeNull();
  });

  it("tears down the viewport and clears the container on unload", () => {
    result({ ok: true, status: "valid", type: "genogram", svg: VALID_SVG, diagnostics: [] });
    const { child, el } = makeChild("genogram");
    child.onload();

    expect(el.querySelector(".schematex-viewport")).not.toBeNull();
    child.onunload();
    expect(el.childElementCount).toBe(0);
  });
});
