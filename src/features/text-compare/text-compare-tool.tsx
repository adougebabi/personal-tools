import { useMemo, useState } from "react";
import { ArrowLeftRight, ClipboardCopy, Eraser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { useLocalDraft } from "@/lib/storage";
import {
  diffLines,
  getHighlightedParts,
  getStats,
  splitLines,
} from "@/features/text-compare/diff";
import type { DiffRow, MarkedPart } from "@/features/text-compare/types";

type TextCompareDraft = {
  left: string;
  right: string;
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
  showOnlyDiffs: boolean;
};

const sampleDraft: TextCompareDraft = {
  left: `server:
  host: nas.local
  port: 8080
  cache: true

features:
  textDiff: enabled
  jsonFormat: planned`,
  right: `server:
  host: nas.local
  port: 8090
  cache: true

features:
  textDiff: enabled
  jsonFormat: enabled
  yamlFormat: planned`,
  ignoreWhitespace: false,
  ignoreCase: false,
  showOnlyDiffs: false,
};

function lineMeta(value: string) {
  return `${splitLines(value).length} 行 · ${value.length} 字符`;
}

function SummaryBadge({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "neutral" | "success" | "error" | "warning";
}) {
  return (
    <Badge tone={tone}>
      <strong>{value}</strong>
      {label}
    </Badge>
  );
}

function MarkedText({ parts }: { parts: MarkedPart[] }) {
  return (
    <>
      {parts.map((part, index) =>
        part.changed ? (
          <mark
            className="rounded bg-amber-300/55 px-0.5 text-inherit"
            key={`${part.value}-${index}`}
          >
            {part.value}
          </mark>
        ) : (
          <span key={`${part.value}-${index}`}>{part.value}</span>
        ),
      )}
    </>
  );
}

function DiffLine({ row, side }: { row: DiffRow; side: "left" | "right" }) {
  const highlighted = getHighlightedParts(row.left, row.right, "smart");
  const text = side === "left" ? row.left : row.right;
  const lineNumber = side === "left" ? row.leftLine : row.rightLine;
  const parts =
    row.type === "changed"
      ? side === "left"
        ? highlighted.left
        : highlighted.right
      : [{ value: text, changed: false }];
  const isRemovedSide =
    side === "left" && (row.type === "removed" || row.type === "changed");
  const isAddedSide =
    side === "right" && (row.type === "added" || row.type === "changed");

  return (
    <div
      className={cn(
        "grid min-h-8 grid-cols-[46px_minmax(0,1fr)] rounded text-sm",
        isRemovedSide ? "bg-rose-50" : "",
        isAddedSide ? "bg-emerald-50" : "",
        text === ""
          ? "bg-[repeating-linear-gradient(-45deg,oklch(97%_0.004_248),oklch(97%_0.004_248)_2px,oklch(99%_0.002_248)_2px,oklch(99%_0.002_248)_5px)]"
          : "",
      )}
    >
      <span className="select-none px-2 py-1.5 text-right font-mono text-xs text-slate-400">
        {lineNumber ?? ""}
      </span>
      <span className="min-w-0 whitespace-pre-wrap break-words px-2 py-1.5 font-mono text-[0.83rem] leading-relaxed">
        {parts.length > 0 ? <MarkedText parts={parts} /> : " "}
      </span>
    </div>
  );
}

function DiffRowView({ row }: { row: DiffRow }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] gap-1 rounded-md">
      <DiffLine row={row} side="left" />
      <span
        className={cn(
          "grid place-items-center rounded font-mono text-xs font-black",
          row.type === "added" ? "bg-emerald-50 text-emerald-700" : "",
          row.type === "removed" ? "bg-rose-50 text-rose-700" : "",
          row.type === "changed" ? "bg-amber-50 text-amber-700" : "",
          row.type === "equal" ? "text-slate-300" : "",
        )}
      >
        {row.type === "equal"
          ? ""
          : row.type === "added"
            ? "+"
            : row.type === "removed"
              ? "-"
              : "±"}
      </span>
      <DiffLine row={row} side="right" />
    </div>
  );
}

export function TextCompareTool() {
  const draft = useLocalDraft<TextCompareDraft>("text-compare", sampleDraft);
  const [toast, setToast] = useState("");

  const rows = useMemo(
    () =>
      diffLines(draft.value.left, draft.value.right, {
        ignoreWhitespace: draft.value.ignoreWhitespace,
        ignoreCase: draft.value.ignoreCase,
      }),
    [
      draft.value.ignoreCase,
      draft.value.ignoreWhitespace,
      draft.value.left,
      draft.value.right,
    ],
  );
  const stats = useMemo(() => getStats(rows), [rows]);
  const visibleRows = draft.value.showOnlyDiffs
    ? rows.filter((row) => row.type !== "equal")
    : rows;

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function updateDraft(patch: Partial<TextCompareDraft>) {
    draft.setValue((current) => ({ ...current, ...patch }));
  }

  function swapTexts() {
    draft.setValue((current) => ({
      ...current,
      left: current.right,
      right: current.left,
    }));
    showToast("已交换左右文本");
  }

  function clearTexts() {
    draft.clearDraft({ ...sampleDraft, left: "", right: "" });
    showToast("已清空");
  }

  async function copySummary() {
    const ok = await copyText(
      [
        "文本比较结果",
        `未变: ${stats.same}`,
        `新增: ${stats.added}`,
        `删除: ${stats.removed}`,
        `修改: ${stats.changed}`,
      ].join("\n"),
    );
    showToast(ok ? "差异摘要已复制" : "当前浏览器不允许复制");
  }

  return (
    <section className="grid min-h-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={swapTexts}>
            <ArrowLeftRight size={16} />
            交换
          </Button>
          <Button onClick={copySummary}>
            <ClipboardCopy size={16} />
            复制摘要
          </Button>
          <Button onClick={clearTexts} variant="danger">
            <Eraser size={16} />
            清空
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SummaryBadge label="未变" tone="neutral" value={stats.same} />
          <SummaryBadge label="新增" tone="success" value={stats.added} />
          <SummaryBadge label="删除" tone="error" value={stats.removed} />
          <SummaryBadge label="修改" tone="warning" value={stats.changed} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 max-xl:grid-cols-1">
        <label className="grid min-h-[300px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <span className="flex min-h-11 items-center justify-between border-b border-slate-200 bg-slate-50 px-3 text-sm font-bold">
            原始文本
            <small className="font-semibold text-slate-500">{lineMeta(draft.value.left)}</small>
          </span>
          <textarea
            className="min-h-[260px] resize-y border-0 bg-white p-3 font-mono text-sm leading-relaxed outline-none focus:ring-2 focus:ring-teal-400/30"
            onChange={(event) => updateDraft({ left: event.target.value })}
            spellCheck={false}
            value={draft.value.left}
          />
        </label>
        <label className="grid min-h-[300px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <span className="flex min-h-11 items-center justify-between border-b border-slate-200 bg-slate-50 px-3 text-sm font-bold">
            更改后文本
            <small className="font-semibold text-slate-500">{lineMeta(draft.value.right)}</small>
          </span>
          <textarea
            className="min-h-[260px] resize-y border-0 bg-white p-3 font-mono text-sm leading-relaxed outline-none focus:ring-2 focus:ring-teal-400/30"
            onChange={(event) => updateDraft({ right: event.target.value })}
            spellCheck={false}
            value={draft.value.right}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            checked={draft.value.ignoreWhitespace}
            onChange={(event) => updateDraft({ ignoreWhitespace: event.target.checked })}
            type="checkbox"
          />
          忽略首尾空白
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            checked={draft.value.ignoreCase}
            onChange={(event) => updateDraft({ ignoreCase: event.target.checked })}
            type="checkbox"
          />
          忽略大小写
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            checked={draft.value.showOnlyDiffs}
            onChange={(event) => updateDraft({ showOnlyDiffs: event.target.checked })}
            type="checkbox"
          />
          只看差异
        </label>
      </div>

      <section className="grid min-h-[520px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3">
          <strong className="text-sm">比较结果</strong>
          <span className="text-xs font-bold text-slate-500">
            {visibleRows.length} 行结果
          </span>
        </div>
        <div className="grid content-start gap-1 overflow-auto p-2">
          {visibleRows.length === 0 ? (
            <div className="grid min-h-[260px] place-items-center text-center text-sm text-slate-500">
              <div>
                <strong className="block text-slate-900">没有差异</strong>
                当前文本在所选规则下完全一致。
              </div>
            </div>
          ) : (
            visibleRows.map((row) => <DiffRowView key={row.id} row={row} />)
          )}
        </div>
      </section>

      {toast ? (
        <div className="fixed bottom-5 right-5 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-lg">
          {toast}
        </div>
      ) : null}
    </section>
  );
}
