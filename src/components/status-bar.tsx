import { Badge } from "@/components/ui/badge";
import type { FormatterDiagnostic } from "@/features/formatters/types";

type StatusBarProps = {
  lineCount: number;
  charCount: number;
  cursorLabel?: string;
  diagnostics?: FormatterDiagnostic[];
  savedLabel?: string;
};

export function StatusBar({
  lineCount,
  charCount,
  cursorLabel,
  diagnostics = [],
  savedLabel = "本地已保存",
}: StatusBarProps) {
  const hasErrors = diagnostics.length > 0;

  return (
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
      <div className="flex flex-wrap items-center gap-2">
        <span>{lineCount} 行</span>
        <span>{charCount} 字符</span>
        {cursorLabel ? <span>{cursorLabel}</span> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={hasErrors ? "error" : "success"}>
          {hasErrors ? `${diagnostics.length} 个异常` : "语法有效"}
        </Badge>
        <span>{savedLabel}</span>
      </div>
    </div>
  );
}
