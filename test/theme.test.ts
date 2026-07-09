import { describe, it, expect, afterEach } from "vitest";
import { resolveTheme, isDarkMode } from "../src/render/theme";

describe("resolveTheme", () => {
  it("maps auto to dark/default based on appearance", () => {
    expect(resolveTheme("auto", true)).toBe("dark");
    expect(resolveTheme("auto", false)).toBe("default");
  });

  it("passes through a known explicit schematex theme regardless of appearance", () => {
    expect(resolveTheme("monochrome", true)).toBe("monochrome");
    expect(resolveTheme("default", true)).toBe("default");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("falls back to the auto mapping for an unknown theme name", () => {
    expect(resolveTheme("neon", true)).toBe("dark");
    expect(resolveTheme("neon", false)).toBe("default");
  });
});

describe("isDarkMode", () => {
  afterEach(() => document.body.classList.remove("theme-dark"));

  it("reflects the theme-dark body class", () => {
    expect(isDarkMode()).toBe(false);
    document.body.classList.add("theme-dark");
    expect(isDarkMode()).toBe(true);
  });
});
