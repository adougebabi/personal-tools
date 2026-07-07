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

  it("merges an added row in both directions", () => {
    const rows = diffLines("a\nc", "a\nb\nc", {
      ignoreCase: false,
      ignoreWhitespace: false,
    });
    const added = rows.find((row) => row.type === "added");

    expect(added).toBeDefined();
    expect(mergeRow("a\nc", "a\nb\nc", added!, "left-to-right").right).toBe(
      "a\nc",
    );
    expect(mergeRow("a\nc", "a\nb\nc", added!, "right-to-left").left).toBe(
      "a\nb\nc",
    );
  });

  it("merges a removed row in both directions", () => {
    const rows = diffLines("a\nb\nc", "a\nc", {
      ignoreCase: false,
      ignoreWhitespace: false,
    });
    const removed = rows.find((row) => row.type === "removed");

    expect(removed).toBeDefined();
    expect(mergeRow("a\nb\nc", "a\nc", removed!, "left-to-right").right).toBe(
      "a\nb\nc",
    );
    expect(mergeRow("a\nb\nc", "a\nc", removed!, "right-to-left").left).toBe(
      "a\nc",
    );
  });
});
