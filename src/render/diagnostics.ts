import type { SchematexResultStatus } from "schematex";

/**
 * What the render child should do with a render result:
 * - `mount`     — valid diagram, show the SVG.
 * - `warn`      — rendered but has warnings; show the SVG plus a warning badge.
 * - `error`     — invalid; show the native error block instead of the SVG.
 */
export type RenderDecision = "mount" | "warn" | "error";

/** Minimal diagnostic shape used by these formatting helpers. */
export type FormattableDiagnostic = {
  severity: "error" | "warning";
  message: string;
  line?: number;
  column?: number;
};

export function decideRender(status: SchematexResultStatus): RenderDecision {
  switch (status) {
    case "valid":
      return "mount";
    case "partial":
      return "warn";
    case "invalid":
    default:
      return "error";
  }
}

/** Format one diagnostic as `line:col message` (position parts omitted if absent). */
export function formatDiagnostic(d: FormattableDiagnostic): string {
  const pos =
    d.line != null ? (d.column != null ? `${d.line}:${d.column} ` : `line ${d.line}: `) : "";
  return `${pos}${d.message}`;
}

/** Join formatted diagnostics into one multi-line string for display/copy. */
export function formatDiagnostics(diagnostics: readonly FormattableDiagnostic[]): string {
  return diagnostics.map(formatDiagnostic).join("\n");
}

/** Count only error-severity diagnostics (used to summarise an error block). */
export function countErrors(diagnostics: readonly FormattableDiagnostic[]): number {
  return diagnostics.filter((d) => d.severity === "error").length;
}
