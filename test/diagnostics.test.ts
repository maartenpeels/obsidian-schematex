import { describe, it, expect } from "vitest";
import {
  decideRender,
  formatDiagnostic,
  formatDiagnostics,
  countErrors,
} from "../src/render/diagnostics";

describe("decideRender", () => {
  it("maps status to a decision", () => {
    expect(decideRender("valid")).toBe("mount");
    expect(decideRender("partial")).toBe("warn");
    expect(decideRender("invalid")).toBe("error");
  });
});

describe("formatDiagnostic", () => {
  it("includes line:col when both present", () => {
    expect(formatDiagnostic({ severity: "error", message: "bad", line: 3, column: 5 })).toBe(
      "3:5 bad",
    );
  });

  it("includes just the line when column is absent", () => {
    expect(formatDiagnostic({ severity: "warning", message: "hmm", line: 7 })).toBe("line 7: hmm");
  });

  it("omits position entirely when absent", () => {
    expect(formatDiagnostic({ severity: "error", message: "nope" })).toBe("nope");
  });
});

describe("formatDiagnostics / countErrors", () => {
  const diagnostics = [
    { severity: "error" as const, message: "e1", line: 1 },
    { severity: "warning" as const, message: "w1" },
    { severity: "error" as const, message: "e2", line: 2, column: 4 },
  ] as const;

  it("joins formatted diagnostics with newlines", () => {
    expect(formatDiagnostics(diagnostics)).toBe("line 1: e1\nw1\n2:4 e2");
  });

  it("counts only errors", () => {
    expect(countErrors(diagnostics)).toBe(2);
    expect(countErrors([])).toBe(0);
  });
});
