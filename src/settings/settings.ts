/**
 * Plugin settings: the shape, the defaults, and a migration-safe merge used
 * when loading persisted data. Kept free of any Obsidian/DOM imports so it can
 * be unit-tested directly.
 */

/** When the zoom/export toolbar is shown over a diagram. */
export type ZoomControlsVisibility = "always" | "hover" | "never";

/** How a diagram is scaled when it first renders. */
export type FitMode = "fit-width" | "fit-contain" | "actual-size";

/** How wheel/trackpad scrolling behaves over a diagram. */
export type ScrollBehavior = "zoom-needs-modifier" | "page-scroll";

/**
 * `auto` follows Obsidian's light/dark mode. Any other string is passed to
 * schematex as an explicit theme name.
 */
export type ThemeSource = "auto" | (string & {});

export interface SchematexSettings {
  zoomControls: ZoomControlsVisibility;
  maxHeight: number;
  fitMode: FitMode;
  themeSource: ThemeSource;
  scrollBehavior: ScrollBehavior;
}

export const DEFAULT_SETTINGS: SchematexSettings = {
  zoomControls: "hover",
  maxHeight: 500,
  fitMode: "fit-contain",
  themeSource: "auto",
  scrollBehavior: "zoom-needs-modifier",
};

/** Lower bound for the inline height setting, in pixels. */
export const MIN_MAX_HEIGHT = 100;

const ZOOM_VALUES: ReadonlySet<string> = new Set(["always", "hover", "never"]);
const FIT_VALUES: ReadonlySet<string> = new Set(["fit-width", "fit-contain", "actual-size"]);
const SCROLL_VALUES: ReadonlySet<string> = new Set(["zoom-needs-modifier", "page-scroll"]);

/**
 * Merge persisted data (which may be `null`, partial, or from an older version)
 * over the defaults, discarding values that are the wrong type or out of range.
 * Unknown keys are dropped. Always returns a complete, valid settings object.
 */
export function mergeSettings(raw: unknown): SchematexSettings {
  const data = (raw && typeof raw === "object" ? raw : {}) as Partial<
    Record<keyof SchematexSettings, unknown>
  >;

  return {
    zoomControls: oneOf(data.zoomControls, ZOOM_VALUES, DEFAULT_SETTINGS.zoomControls),
    maxHeight: positiveInt(data.maxHeight, DEFAULT_SETTINGS.maxHeight, MIN_MAX_HEIGHT),
    fitMode: oneOf(data.fitMode, FIT_VALUES, DEFAULT_SETTINGS.fitMode),
    themeSource: nonEmptyString(data.themeSource, DEFAULT_SETTINGS.themeSource),
    scrollBehavior: oneOf(data.scrollBehavior, SCROLL_VALUES, DEFAULT_SETTINGS.scrollBehavior),
  };
}

function oneOf<T extends string>(value: unknown, allowed: ReadonlySet<string>, fallback: T): T {
  return typeof value === "string" && allowed.has(value) ? (value as T) : fallback;
}

function positiveInt(value: unknown, fallback: number, min: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.round(value));
}

function nonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}
