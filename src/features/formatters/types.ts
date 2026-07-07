export type FormatterKind = "json" | "yaml";

export type FormatterDiagnostic = {
  message: string;
  from: number;
  to: number;
  line: number;
  column: number;
  severity: "error" | "warning" | "info";
  source: "json" | "yaml";
};

export type FormatterMeta = {
  lineCount: number;
  charCount: number;
};

export type FormatterResult<TValue = unknown> =
  | {
      ok: true;
      value: TValue;
      output: string;
      meta: FormatterMeta;
      diagnostics: [];
    }
  | {
      ok: false;
      output: "";
      meta: FormatterMeta;
      diagnostics: FormatterDiagnostic[];
      value?: undefined;
    };

export type JsonValue =
  | null
  | string
  | number
  | boolean
  | JsonValue[]
  | { [key: string]: JsonValue };
