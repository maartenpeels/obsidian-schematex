import { describe, it, expect } from "vitest";
import { detectDiagramType, exportBaseName } from "../src/render/detect-type";

describe("detectDiagramType", () => {
  it("returns the first token", () => {
    expect(detectDiagramType("genogram\n  alice [female]")).toBe("genogram");
    expect(detectDiagramType("   circuit  foo")).toBe("circuit");
  });

  it("strips unsafe characters", () => {
    expect(detectDiagramType("../evil type")).toBe("evil");
    expect(detectDiagramType("<script>")).toBe("script");
  });

  it("handles empty/whitespace source", () => {
    expect(detectDiagramType("")).toBe("");
    expect(detectDiagramType("   \n ")).toBe("");
  });
});

describe("exportBaseName", () => {
  it("prefixes the detected type", () => {
    expect(exportBaseName("genogram\n x")).toBe("schematex-genogram");
  });

  it("falls back when no type is present", () => {
    expect(exportBaseName("")).toBe("schematex-diagram");
  });
});
