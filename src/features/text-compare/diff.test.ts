import { describe, expect, it } from "vitest";
import { diffLines, getStats, mergeRow } from "@/features/text-compare/diff";

describe("text diff", () => {
  it("detects changed, added, and equal rows", () => {
    const rows = diffLines("a\nb\nc", "a\nB\nc\nd", {
      ignoreCase: false,
      ignoreWhitespace: false,
    });
    const stats = getStats(rows);

    expect(stats.same).toBe(2);
    expect(stats.changed).toBe(1);
    expect(stats.added).toBe(1);
  });

  it("merges a changed row from left to right", () => {
    const rows = diffLines("a\nb", "a\nB", {
      ignoreCase: false,
      ignoreWhitespace: false,
    });
    const changed = rows.find((row) => row.type === "changed");

    expect(changed).toBeDefined();
    const merged = mergeRow("a\nb", "a\nB", changed!, "left-to-right");
    expect(merged.right).toBe("a\nb");
  });
});
