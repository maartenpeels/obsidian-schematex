/**
 * A schematex diagram declares its type as the first whitespace-delimited token
 * of the source (e.g. `genogram`, `circuit`). We only use this for a `data-`
 * attribute (styling hook) and to name exported files; schematex itself detects
 * the type when rendering, so this never needs to be exhaustive.
 */
export function detectDiagramType(source: string): string {
  const token = source.trimStart().split(/\s+/, 1)[0] ?? "";
  // Strip anything that isn't a plausible identifier char so it's safe as a
  // filename fragment and attribute value.
  return token.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** A filesystem-safe base name for an exported diagram, e.g. `schematex-genogram`. */
export function exportBaseName(source: string): string {
  const type = detectDiagramType(source);
  return type ? `schematex-${type}` : "schematex-diagram";
}
