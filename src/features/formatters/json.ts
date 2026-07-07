import {
  getMeta,
  lineColumnToOffset,
  makeDiagnostic,
} from "@/features/formatters/diagnostics";
import type { FormatterResult, JsonValue } from "@/features/formatters/types";

const POSITION_PATTERN = /position\s+(\d+)/i;
const LINE_COLUMN_PATTERN = /line\s+(\d+)\s+column\s+(\d+)/i;

export function formatJsonValue(value: JsonValue) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function minifyJsonValue(value: JsonValue) {
  return JSON.stringify(value);
}

function getJsonErrorOffset(input: string, error: Error) {
  const message = error.message;
  const positionMatch = message.match(POSITION_PATTERN);
  if (positionMatch) {
    return Number(positionMatch[1]);
  }

  const lineColumnMatch = message.match(LINE_COLUMN_PATTERN);
  if (lineColumnMatch) {
    return lineColumnToOffset(input, Number(lineColumnMatch[1]), Number(lineColumnMatch[2]));
  }

  return 0;
}

export function parseJson(input: string): FormatterResult<JsonValue> {
  const meta = getMeta(input);
  if (input.trim().length === 0) {
    return {
      ok: false,
      output: "",
      meta,
      diagnostics: [
        makeDiagnostic(input, {
          message: "JSON 内容为空。",
          offset: 0,
          source: "json",
        }),
      ],
    };
  }

  try {
    const value = JSON.parse(input) as JsonValue;
    return {
      ok: true,
      value,
      output: formatJsonValue(value),
      meta,
      diagnostics: [],
    };
  } catch (error) {
    const syntaxError = error instanceof Error ? error : new Error("JSON 解析失败。");
    return {
      ok: false,
      output: "",
      meta,
      diagnostics: [
        makeDiagnostic(input, {
          message: syntaxError.message,
          offset: getJsonErrorOffset(input, syntaxError),
          source: "json",
        }),
      ],
    };
  }
}
