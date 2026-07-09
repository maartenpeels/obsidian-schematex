import { describe, it, expect } from "vitest";
import { DEFAULT_SETTINGS, MIN_MAX_HEIGHT, mergeSettings } from "../src/settings/settings";

describe("mergeSettings", () => {
  it("returns defaults for null/undefined/non-object input", () => {
    expect(mergeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(mergeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(mergeSettings(42)).toEqual(DEFAULT_SETTINGS);
    expect(mergeSettings("nope")).toEqual(DEFAULT_SETTINGS);
  });

  it("keeps valid values and fills the rest from defaults", () => {
    const merged = mergeSettings({ zoomControls: "never", fitMode: "actual-size" });
    expect(merged.zoomControls).toBe("never");
    expect(merged.fitMode).toBe("actual-size");
    expect(merged.maxHeight).toBe(DEFAULT_SETTINGS.maxHeight);
    expect(merged.scrollBehavior).toBe(DEFAULT_SETTINGS.scrollBehavior);
  });

  it("discards out-of-enum values", () => {
    const merged = mergeSettings({ zoomControls: "sometimes", scrollBehavior: 3 });
    expect(merged.zoomControls).toBe(DEFAULT_SETTINGS.zoomControls);
    expect(merged.scrollBehavior).toBe(DEFAULT_SETTINGS.scrollBehavior);
  });

  it("clamps and rounds maxHeight, rejecting non-numbers", () => {
    expect(mergeSettings({ maxHeight: 10 }).maxHeight).toBe(MIN_MAX_HEIGHT);
    expect(mergeSettings({ maxHeight: 640.7 }).maxHeight).toBe(641);
    expect(mergeSettings({ maxHeight: "800" }).maxHeight).toBe(DEFAULT_SETTINGS.maxHeight);
    expect(mergeSettings({ maxHeight: NaN }).maxHeight).toBe(DEFAULT_SETTINGS.maxHeight);
  });

  it("accepts an explicit theme string but rejects empty ones", () => {
    expect(mergeSettings({ themeSource: "monochrome" }).themeSource).toBe("monochrome");
    expect(mergeSettings({ themeSource: "   " }).themeSource).toBe(DEFAULT_SETTINGS.themeSource);
  });

  it("drops unknown keys", () => {
    const merged = mergeSettings({ bogus: true, maxHeight: 300 }) as unknown as Record<
      string,
      unknown
    >;
    expect(merged.bogus).toBeUndefined();
    expect(merged.maxHeight).toBe(300);
  });
});
