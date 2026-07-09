import type { SchematexConfig } from "schematex";
import type { SchematexSettings } from "../settings/settings";
import { resolveTheme } from "./theme";

/**
 * Build the config passed to schematex's `renderResult`. Kept pure so the
 * theme resolution is testable without a DOM: callers supply `isDark`.
 *
 * We deliberately leave `type` unset — schematex detects the diagram type from
 * the source's first line. Sizing/padding are left to schematex's defaults; the
 * viewport handles fitting on our side.
 */
export function buildConfig(settings: SchematexSettings, isDark: boolean): SchematexConfig {
  return {
    theme: resolveTheme(settings.themeSource, isDark),
  };
}
