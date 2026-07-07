import type { FormatterDiagnostic, FormatterMeta } from "@/features/formatters/types";

export function splitLines(value: string) {
  if (value.length === 0) {
    return [];
  }
  return value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
}

export function getMeta(value: string): FormatterMeta {
  return {
    lineCount: splitLines(value).length,
    charCount: value.length,
  };
}

export function offsetToLineColumn(value: string, offset: number) {
  const normalizedOffset = Math.min(Math.max(offset, 0), value.length);
  const prefix = value.slice(0, normalizedOffset).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = prefix.split("\n");
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export function lineColumnToOffset(value: string, line: number, column: number) {
  const lines = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const before = lines.slice(0, Math.max(line - 1, 0)).join("\n");
  const lineStart = before.length === 0 ? 0 : before.length + 1;
  return Math.min(lineStart + Math.max(column - 1, 0), value.length);
}

export function makeDiagnostic(
  value: string,
  input: {
    message: string;
    offset: number;
    source: "json" | "yaml";
  },
): FormatterDiagnostic {
  const { line, column } = offsetToLineColumn(value, input.offset);
  return {
    message: input.message,
    from: Math.min(Math.max(input.offset, 0), value.length),
    to: Math.min(Math.max(input.offset + 1, 1), Math.max(value.length, 1)),
    line,
    column,
    severity: "error",
    source: input.source,
  };
}
