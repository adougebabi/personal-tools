import { LineCounter, parseDocument, stringify } from "yaml";
import {
  getMeta,
  makeDiagnostic,
} from "@/features/formatters/diagnostics";
import type { FormatterDiagnostic, FormatterResult } from "@/features/formatters/types";

type YamlErrorLike = Error & {
  pos?: [number, number];
};

function diagnosticFromYamlError(
  input: string,
  error: YamlErrorLike,
): FormatterDiagnostic {
  const offset = Array.isArray(error.pos) ? error.pos[0] : 0;
  return makeDiagnostic(input, {
    message: error.message,
    offset,
    source: "yaml",
  });
}

export function parseYaml(input: string): FormatterResult<unknown> {
  const meta = getMeta(input);
  if (input.trim().length === 0) {
    return {
      ok: false,
      output: "",
      meta,
      diagnostics: [
        makeDiagnostic(input, {
          message: "YAML 内容为空。",
          offset: 0,
          source: "yaml",
        }),
      ],
    };
  }

  try {
    const lineCounter = new LineCounter();
    const document = parseDocument(input, {
      lineCounter,
      prettyErrors: false,
    });

    if (document.errors.length > 0) {
      return {
        ok: false,
        output: "",
        meta,
        diagnostics: document.errors.map((error) =>
          diagnosticFromYamlError(input, error as YamlErrorLike),
        ),
      };
    }

    const value = document.toJS();
    return {
      ok: true,
      value,
      output: stringify(value, { indent: 2 }),
      meta,
      diagnostics: [],
    };
  } catch (error) {
    const yamlError = error instanceof Error ? error : new Error("YAML 解析失败。");
    return {
      ok: false,
      output: "",
      meta,
      diagnostics: [diagnosticFromYamlError(input, yamlError as YamlErrorLike)],
    };
  }
}
