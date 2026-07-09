import { renderResult } from "schematex";
import type { SchematexConfig, SchematexDiagnostic } from "schematex";
import { decideRender, formatDiagnostics, countErrors } from "./diagnostics";

export type RenderOutcome =
  | { kind: "diagram"; svg: SVGSVGElement; warnings: SchematexDiagnostic[] }
  | { kind: "error"; diagnostics: SchematexDiagnostic[] };

/**
 * Render DSL source to an outcome the viewport can act on. Uses schematex's
 * `renderResult` (never throws) and parses the returned SVG string into a live
 * element via `DOMParser` — no `innerHTML`, no regex.
 */
export function renderDiagram(
  source: string,
  config: SchematexConfig,
  doc: Document = activeDocument,
): RenderOutcome {
  const result = renderResult(source, config);

  if (decideRender(result.status) === "error") {
    return { kind: "error", diagnostics: result.diagnostics };
  }

  const svg = parseSvg(result.svg, doc);
  if (!svg) {
    return {
      kind: "error",
      diagnostics: [
        {
          severity: "error",
          code: "svg-parse-failed",
          message: "Rendered SVG could not be parsed.",
          fatal: true,
        },
      ],
    };
  }

  const warnings = result.status === "partial" ? result.diagnostics : [];
  return { kind: "diagram", svg, warnings };
}

/**
 * Parse an SVG string into an `SVGSVGElement` owned by the current document.
 * Returns `null` on malformed markup or a non-`svg` root.
 *
 * Prefers `image/svg+xml` (produces real SVG elements in browsers); falls back
 * to `text/html` for environments — like happy-dom in tests — where SVG parsing
 * isn't fully implemented.
 */
export function parseSvg(svgString: string, doc: Document = activeDocument): SVGSVGElement | null {
  const parser = new DOMParser();

  const asSvg = parser.parseFromString(svgString, "image/svg+xml");
  if (!asSvg.querySelector("parsererror")) {
    const root = asSvg.documentElement;
    if (root && root.localName.toLowerCase() === "svg") {
      return doc.importNode(root, true) as unknown as SVGSVGElement;
    }
  }

  const asHtml = parser.parseFromString(svgString, "text/html");
  const svg = asHtml.body?.querySelector("svg");
  if (!svg) return null;
  return doc.importNode(svg, true);
}

/**
 * Build a native error block: a summary, the formatted diagnostics, and a
 * button to copy the offending source. Uses standard DOM so it works outside
 * Obsidian (tests) as well as in it.
 */
export function buildErrorBlock(
  source: string,
  diagnostics: SchematexDiagnostic[],
  doc: Document = activeDocument,
): HTMLElement {
  const el = doc.createElement("div");
  el.className = "schematex-error";

  const errors = countErrors(diagnostics);
  const header = doc.createElement("div");
  header.className = "schematex-error-header";
  const strong = doc.createElement("strong");
  strong.textContent =
    errors > 0 ? `Schematex error${errors > 1 ? "s" : ""}` : "Schematex could not render this diagram";
  header.appendChild(strong);

  const copyBtn = doc.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "schematex-copy-btn";
  copyBtn.textContent = "Copy source";
  copyBtn.addEventListener("click", () => {
    void navigator.clipboard?.writeText(source);
  });
  header.appendChild(copyBtn);
  el.appendChild(header);

  const message = formatDiagnostics(diagnostics);
  if (message) {
    const pre = doc.createElement("pre");
    pre.className = "schematex-error-body";
    pre.textContent = message;
    el.appendChild(pre);
  }

  return el;
}

/** Build a small warning badge summarising non-fatal diagnostics. */
export function buildWarningBadge(
  diagnostics: SchematexDiagnostic[],
  doc: Document = activeDocument,
): HTMLElement {
  const el = doc.createElement("div");
  el.className = "schematex-warning";
  el.setAttribute("role", "status");
  const count = diagnostics.length;
  el.textContent = `⚠ ${count} warning${count === 1 ? "" : "s"}`;
  el.title = formatDiagnostics(diagnostics);
  return el;
}
