import type { ThemeSource } from "../settings/settings";

/** schematex's built-in theme names (`ThemeName` in schematex's types). */
export const SCHEMATEX_THEMES = ["default", "monochrome", "dark"] as const;
export type SchematexTheme = (typeof SCHEMATEX_THEMES)[number];

/**
 * Resolve the schematex theme to render with.
 *
 * `auto` follows Obsidian's appearance: dark mode → `dark`, light → `default`.
 * Any other setting value is treated as an explicit schematex theme name and
 * passed through (falling back to the auto mapping if it isn't a known theme).
 */
export function resolveTheme(themeSource: ThemeSource, isDark: boolean): SchematexTheme {
  if (themeSource !== "auto" && isSchematexTheme(themeSource)) {
    return themeSource;
  }
  return isDark ? "dark" : "default";
}

/** True when the document is in Obsidian's dark mode. */
export function isDarkMode(doc: Document = activeDocument): boolean {
  return doc.body.classList.contains("theme-dark");
}

function isSchematexTheme(value: string): value is SchematexTheme {
  return (SCHEMATEX_THEMES as readonly string[]).includes(value);
}
