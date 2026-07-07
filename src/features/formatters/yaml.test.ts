import { describe, expect, it } from "vitest";
import { parseYaml } from "@/features/formatters/yaml";

describe("yaml formatter", () => {
  it("formats valid YAML", () => {
    const result = parseYaml("server:\n  port: 8088\n");

    expect(result.ok).toBe(true);
    expect(result.output).toContain("server:");
    expect(result.output).toContain("port: 8088");
  });

  it("returns a diagnostic for invalid YAML", () => {
    const result = parseYaml("server:\n  ports: [8080, 8088\n");

    expect(result.ok).toBe(false);
    expect(result.diagnostics[0]).toMatchObject({
      source: "yaml",
      severity: "error",
    });
    expect(result.diagnostics[0].line).toBeGreaterThanOrEqual(1);
    expect(result.diagnostics[0].column).toBeGreaterThanOrEqual(1);
  });
});
