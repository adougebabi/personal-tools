import { describe, expect, it } from "vitest";
import { formatJsonValue, minifyJsonValue, parseJson } from "@/features/formatters/json";

describe("json formatter", () => {
  it("formats and minifies valid JSON", () => {
    const result = parseJson('{"b":2,"a":true}');

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(formatJsonValue(result.value)).toContain('"b": 2');
      expect(minifyJsonValue(result.value)).toBe('{"b":2,"a":true}');
    }
  });

  it("returns a diagnostic for invalid JSON", () => {
    const result = parseJson('{\n  "a":,\n  "b": 2\n}');

    expect(result.ok).toBe(false);
    expect(result.diagnostics[0]).toMatchObject({
      source: "json",
      severity: "error",
    });
    expect(result.diagnostics[0].line).toBeGreaterThanOrEqual(1);
    expect(result.diagnostics[0].column).toBeGreaterThanOrEqual(1);
  });
});
