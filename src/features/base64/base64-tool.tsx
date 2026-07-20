import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Binary,
  Clipboard,
  Copy,
  Eraser,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/code-editor";
import { decodeBase64, encodeBase64 } from "@/features/base64/base64";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { useLocalDraft } from "@/lib/storage";

type Base64Mode = "encode" | "decode";

type Base64Draft = {
  source: string;
  mode: Base64Mode;
};

const emptyDraft: Base64Draft = {
  source: "",
  mode: "encode",
};

const modeDetails: Record<
  Base64Mode,
  { sourceLabel: string; outputLabel: string; sourceBadge: string }
> = {
  encode: {
    sourceLabel: "待编码文本",
    outputLabel: "Base64 输出",
    sourceBadge: "UTF-8",
  },
  decode: {
    sourceLabel: "待解码 Base64",
    outputLabel: "解码文本",
    sourceBadge: "标准 Base64",
  },
};

function getTextMeta(value: string) {
  return {
    lineCount: value === "" ? 1 : value.split("\n").length,
    charCount: Array.from(value).length,
  };
}

export function Base64Tool() {
  const draft = useLocalDraft<Base64Draft>("base64", emptyDraft);
  const [toast, setToast] = useState("");
  const { mode, source } = draft.value;
  const details = modeDetails[mode];

  const result = useMemo(
    () =>
      mode === "encode"
        ? ({ ok: true, value: encodeBase64(source) } as const)
        : decodeBase64(source),
    [mode, source],
  );
  const output = result.ok ? result.value : "";
  const sourceMeta = getTextMeta(source);
  const outputMeta = getTextMeta(output);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  async function copyOutput() {
    const ok = await copyText(output);
    showToast(ok ? "已复制输出" : "当前浏览器不允许复制");
  }

  function swapDirection() {
    if (!result.ok || output === "") {
      return;
    }

    draft.setValue({
      source: output,
      mode: mode === "encode" ? "decode" : "encode",
    });
    showToast("已交换输入与输出");
  }

  function clearWorkspace() {
    draft.clearDraft({ source: "", mode });
    showToast("已清空");
  }

  function changeMode(nextMode: Base64Mode) {
    draft.setValue((current) => ({ ...current, mode: nextMode }));
  }

  function changeSource(nextSource: string) {
    draft.setValue((current) => ({ ...current, source: nextSource }));
  }

  return (
    <section className="grid min-h-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <div
          aria-label="转换方向"
          className="flex rounded-md border border-slate-200 bg-slate-50 p-1"
          role="group"
        >
          <button
            aria-pressed={mode === "encode"}
            className={cn(
              "min-h-8 rounded px-3 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/20",
              mode === "encode"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500 hover:bg-white/70 hover:text-slate-800",
            )}
            onClick={() => changeMode("encode")}
            type="button"
          >
            编码
          </button>
          <button
            aria-pressed={mode === "decode"}
            className={cn(
              "min-h-8 rounded px-3 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/20",
              mode === "decode"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500 hover:bg-white/70 hover:text-slate-800",
            )}
            onClick={() => changeMode("decode")}
            type="button"
          >
            解码
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={!result.ok || output === ""} onClick={copyOutput}>
            <Copy size={16} />
            复制输出
          </Button>
          <Button disabled={!result.ok || output === ""} onClick={swapDirection}>
            <ArrowLeftRight size={16} />
            交换
          </Button>
          <Button onClick={clearWorkspace} variant="danger">
            <Eraser size={16} />
            清空
          </Button>
        </div>
      </div>

      <div className="grid min-h-[620px] grid-cols-2 gap-3 max-xl:grid-cols-1">
        <div className="grid min-h-[460px] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <div className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3">
            <div className="flex min-w-0 items-center gap-2">
              <FileText aria-hidden="true" size={17} />
              <strong className="truncate text-sm">{details.sourceLabel}</strong>
            </div>
            <Badge>{details.sourceBadge}</Badge>
          </div>
          <CodeEditor
            ariaLabel={details.sourceLabel}
            language="text"
            onChange={changeSource}
            value={source}
          />
          <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
            <span>
              {sourceMeta.lineCount} 行 · {sourceMeta.charCount} 字符
            </span>
            <span>本地已保存</span>
          </div>
        </div>

        <div className="grid min-h-[460px] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <div className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3">
            <div className="flex min-w-0 items-center gap-2">
              <Binary aria-hidden="true" size={17} />
              <strong className="truncate text-sm">{details.outputLabel}</strong>
            </div>
            <Badge tone={result.ok ? "success" : "error"}>
              {result.ok ? "实时生成" : "格式无效"}
            </Badge>
          </div>

          {result.ok ? (
            <CodeEditor
              ariaLabel={details.outputLabel}
              language="text"
              readOnly
              value={output}
            />
          ) : (
            <div
              className="grid min-h-[260px] place-items-center bg-rose-50/40 p-5"
              role="alert"
            >
              <div className="flex max-w-lg items-start gap-3 rounded-md border border-rose-200 bg-white p-4 text-sm text-rose-900 shadow-sm">
                <AlertCircle className="mt-0.5 shrink-0" size={19} />
                <span className="font-semibold leading-6">{result.error}</span>
              </div>
            </div>
          )}

          <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
            <span>
              {outputMeta.lineCount} 行 · {outputMeta.charCount} 字符
            </span>
            <span>{result.ok ? "仅在浏览器中处理" : "输出已暂停"}</span>
          </div>
        </div>
      </div>

      {toast ? (
        <div className="fixed bottom-5 right-5 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-lg">
          <Clipboard className="mr-2 inline" size={16} />
          {toast}
        </div>
      ) : null}
    </section>
  );
}
