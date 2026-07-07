import { lazy, Suspense, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Clipboard,
  Code2,
  Copy,
  Eraser,
  FileJson2,
  Minimize2,
  Trees,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CodeEditor,
  type CodeEditorHandle,
  type CursorPosition,
} from "@/components/code-editor";
import { StatusBar } from "@/components/status-bar";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { useLocalDraft } from "@/lib/storage";
import {
  formatJsonValue,
  minifyJsonValue,
  parseJson,
} from "@/features/formatters/json";
import { parseYaml } from "@/features/formatters/yaml";
import type {
  FormatterDiagnostic,
  FormatterKind,
  JsonValue,
} from "@/features/formatters/types";

type FormatterToolProps = {
  kind: FormatterKind;
};

type JsonPanel = "output" | "tree";

const JsonTreeEditor = lazy(() =>
  import("@/features/formatters/json-tree-editor").then((module) => ({
    default: module.JsonTreeEditor,
  })),
);

const jsonSample = `{
  "server": {
    "host": "nas.local",
    "port": 8088,
    "features": ["text-diff", "json-format", "yaml-format"]
  },
  "localOnly": true
}
`;

const yamlSample = `server:
  host: nas.local
  port: 8088
  features:
    - text-diff
    - json-format
    - yaml-format
localOnly: true
`;

function getTitle(kind: FormatterKind) {
  return kind === "json" ? "JSON 工作台" : "YAML 工作台";
}

function getInputLabel(kind: FormatterKind) {
  return kind === "json" ? "JSON 输入" : "YAML 输入";
}

function formatCursorLabel(cursor: CursorPosition | null) {
  if (!cursor) {
    return undefined;
  }
  return `Ln ${cursor.line}, Col ${cursor.column}`;
}

function DiagnosticPanel({
  diagnostics,
  onSelect,
}: {
  diagnostics: FormatterDiagnostic[];
  onSelect: (diagnostic: FormatterDiagnostic) => void;
}) {
  if (diagnostics.length === 0) {
    return (
      <div className="flex min-h-14 items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 text-sm text-emerald-800">
        <CheckCircle2 size={18} />
        当前内容语法有效。
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {diagnostics.map((diagnostic, index) => (
        <button
          className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-left text-sm text-rose-900 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-400/25"
          key={`${diagnostic.source}-${diagnostic.from}-${index}`}
          onClick={() => onSelect(diagnostic)}
          type="button"
        >
          <span className="block font-bold">
            第 {diagnostic.line} 行，第 {diagnostic.column} 列
          </span>
          <span className="mt-1 block text-rose-800">{diagnostic.message}</span>
        </button>
      ))}
    </div>
  );
}

export function FormatterTool({ kind }: FormatterToolProps) {
  const fallback = kind === "json" ? jsonSample : yamlSample;
  const draft = useLocalDraft(`${kind}:source`, fallback);
  const [cursor, setCursor] = useState<CursorPosition | null>(null);
  const [jsonPanel, setJsonPanel] = useState<JsonPanel>("tree");
  const [toast, setToast] = useState("");
  const editorRef = useRef<CodeEditorHandle | null>(null);

  const result = useMemo(
    () => (kind === "json" ? parseJson(draft.value) : parseYaml(draft.value)),
    [draft.value, kind],
  );

  const output = result.ok
    ? kind === "json"
      ? formatJsonValue(result.value as JsonValue)
      : result.output
    : "";

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function applyFormat() {
    if (!result.ok) {
      editorRef.current?.focusAt(result.diagnostics[0]?.from ?? 0);
      return;
    }
    draft.setValue(output);
    setJsonPanel(kind === "json" ? "tree" : "output");
    showToast("已格式化");
  }

  function applyMinify() {
    if (kind !== "json" || !result.ok) {
      editorRef.current?.focusAt(result.diagnostics[0]?.from ?? 0);
      return;
    }
    draft.setValue(minifyJsonValue(result.value as JsonValue));
    setJsonPanel("output");
    showToast("已压缩");
  }

  async function copyOutput() {
    const ok = await copyText(result.ok ? output : draft.value);
    showToast(ok ? "已复制" : "当前浏览器不允许复制");
  }

  function clearWorkspace() {
    draft.clearDraft("");
    setJsonPanel(kind === "json" ? "tree" : "output");
    showToast("已清空");
  }

  function handleTreeChange(value: JsonValue) {
    draft.setValue(formatJsonValue(value));
    setJsonPanel("tree");
  }

  const hasDiagnostics = result.diagnostics.length > 0;
  const validJsonValue =
    kind === "json" && result.ok ? (result.value as JsonValue) : null;

  return (
    <section className="grid min-h-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <div className="min-w-0">
          <h2 className="m-0 text-sm font-black text-slate-900">{getTitle(kind)}</h2>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {kind === "json"
              ? "格式化、压缩、校验，并在树视图里编辑结构。"
              : "格式化、校验，并把 YAML 语法异常定位到编辑器。"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={applyFormat} variant="primary">
            <Wand2 size={16} />
            格式化
          </Button>
          {kind === "json" ? (
            <Button onClick={applyMinify}>
              <Minimize2 size={16} />
              压缩
            </Button>
          ) : null}
          <Button onClick={copyOutput}>
            <Copy size={16} />
            复制输出
          </Button>
          <Button onClick={clearWorkspace} variant="danger">
            <Eraser size={16} />
            清空
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "grid min-h-[680px] gap-3",
          kind === "json"
            ? "grid-cols-[minmax(0,1fr)_minmax(360px,0.96fr)] max-xl:grid-cols-1"
            : "grid-cols-2 max-xl:grid-cols-1",
        )}
      >
        <div className="grid min-h-[520px] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <div className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3">
            <div className="flex items-center gap-2">
              <Code2 size={17} />
              <strong className="text-sm">{getInputLabel(kind)}</strong>
            </div>
            <Badge tone={hasDiagnostics ? "error" : "success"}>
              {hasDiagnostics ? "需要修正" : "有效"}
            </Badge>
          </div>
          <CodeEditor
            ariaLabel={getInputLabel(kind)}
            diagnostics={result.diagnostics}
            language={kind}
            onChange={draft.setValue}
            onCursorChange={setCursor}
            ref={editorRef}
            value={draft.value}
          />
          <StatusBar
            charCount={result.meta.charCount}
            cursorLabel={formatCursorLabel(cursor)}
            diagnostics={result.diagnostics}
            lineCount={result.meta.lineCount}
          />
        </div>

        <div className="grid min-h-[520px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3">
            <div className="flex items-center gap-2">
              {kind === "json" ? <Trees size={17} /> : <FileJson2 size={17} />}
              <strong className="text-sm">
                {kind === "json" ? "结构 / 输出" : "格式化输出"}
              </strong>
            </div>
            {kind === "json" ? (
              <div className="flex rounded-md border border-slate-200 bg-white p-1">
                <button
                  className={cn(
                    "rounded px-3 py-1 text-xs font-bold transition",
                    jsonPanel === "tree"
                      ? "bg-teal-100 text-teal-950"
                      : "text-slate-500 hover:bg-slate-100",
                  )}
                  disabled={!validJsonValue}
                  onClick={() => setJsonPanel("tree")}
                  type="button"
                >
                  树编辑
                </button>
                <button
                  className={cn(
                    "rounded px-3 py-1 text-xs font-bold transition",
                    jsonPanel === "output"
                      ? "bg-teal-100 text-teal-950"
                      : "text-slate-500 hover:bg-slate-100",
                  )}
                  onClick={() => setJsonPanel("output")}
                  type="button"
                >
                  输出
                </button>
              </div>
            ) : null}
          </div>

          <div className="min-h-0 overflow-auto">
            {hasDiagnostics ? (
              <div className="grid gap-3 p-3">
                <DiagnosticPanel
                  diagnostics={result.diagnostics}
                  onSelect={(diagnostic) => editorRef.current?.focusAt(diagnostic.from)}
                />
                <p className="m-0 text-xs font-medium text-slate-500">
                  点击异常可以跳到编辑器中的对应位置。
                </p>
              </div>
            ) : kind === "json" && jsonPanel === "tree" && validJsonValue ? (
              <Suspense
                fallback={
                  <div className="grid min-h-[360px] place-items-center text-sm font-semibold text-slate-500">
                    正在打开树编辑器...
                  </div>
                }
              >
                <JsonTreeEditor onChange={handleTreeChange} value={validJsonValue} />
              </Suspense>
            ) : (
              <CodeEditor
                ariaLabel={`${kind.toUpperCase()} 格式化输出`}
                language={kind}
                readOnly
                value={output}
              />
            )}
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
