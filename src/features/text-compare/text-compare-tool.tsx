import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ClipboardCopy,
  Eraser,
  GitCompareArrows,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { useLocalDraft } from "@/lib/storage";
import {
  diffLines,
  getHighlightedParts,
  getStats,
  mergeRow,
  splitLines,
} from "@/features/text-compare/diff";
import type {
  DiffRow,
  MarkedPart,
  Precision,
  ViewMode,
} from "@/features/text-compare/types";

type TextCompareDraft = {
  left: string;
  right: string;
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
  showOnlyDiffs: boolean;
  viewMode: ViewMode;
  precision: Precision;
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
  viewMode: "split",
  precision: "smart",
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
  tone: "neutral" | "success" | "error" | "warning" | "info";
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

function DiffLine({
  side,
  row,
  precision,
}: {
  side: "left" | "right";
  row: DiffRow;
  precision: Precision;
}) {
  const highlighted = getHighlightedParts(row.left, row.right, precision);
  const text = side === "left" ? row.left : row.right;
  const lineNumber = side === "left" ? row.leftLine : row.rightLine;
  const parts =
    row.type === "changed"
      ? side === "left"
        ? highlighted.left
        : highlighted.right
      : [{ value: text, changed: false }];

  return (
    <div
      className={cn(
        "grid min-h-8 grid-cols-[46px_minmax(0,1fr)] rounded text-sm",
        side === "left" && (row.type === "removed" || row.type === "changed")
          ? "bg-rose-50"
          : "",
        side === "right" && (row.type === "added" || row.type === "changed")
          ? "bg-emerald-50"
          : "",
        text === "" ? "bg-[repeating-linear-gradient(-45deg,oklch(97%_0.004_248),oklch(97%_0.004_248)_2px,oklch(99%_0.002_248)_2px,oklch(99%_0.002_248)_5px)]" : "",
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

function SplitRow({
  row,
  selected,
  precision,
  onSelect,
}: {
  row: DiffRow;
  selected: boolean;
  precision: Precision;
  onSelect: () => void;
}) {
  return (
    <button
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] gap-1 rounded-md text-left transition",
        row.type !== "equal" ? "cursor-pointer hover:bg-slate-100" : "cursor-default",
        selected ? "bg-teal-50 ring-2 ring-teal-400/35" : "",
      )}
      disabled={row.type === "equal"}
      onClick={onSelect}
      type="button"
    >
      <DiffLine precision={precision} row={row} side="left" />
      <span className="grid place-items-center text-xs font-black text-slate-300">
        {row.type === "equal" ? "" : row.type === "added" ? "+" : row.type === "removed" ? "-" : "±"}
      </span>
      <DiffLine precision={precision} row={row} side="right" />
    </button>
  );
}

function UnifiedRow({
  row,
  selected,
  precision,
  onSelect,
}: {
  row: DiffRow;
  selected: boolean;
  precision: Precision;
  onSelect: () => void;
}) {
  const highlighted = getHighlightedParts(row.left, row.right, precision);

  function renderLine(type: "removed" | "added" | "equal", line: number | null, parts: MarkedPart[]) {
    return (
      <div
        className={cn(
          "grid min-h-8 grid-cols-[28px_46px_minmax(0,1fr)] rounded text-sm",
          type === "removed" ? "bg-rose-50" : "",
          type === "added" ? "bg-emerald-50" : "",
        )}
      >
        <span className="grid place-items-center font-mono text-xs font-black text-slate-400">
          {type === "added" ? "+" : type === "removed" ? "-" : ""}
        </span>
        <span className="select-none px-2 py-1.5 text-right font-mono text-xs text-slate-400">
          {line ?? ""}
        </span>
        <span className="min-w-0 whitespace-pre-wrap break-words px-2 py-1.5 font-mono text-[0.83rem] leading-relaxed">
          <MarkedText parts={parts} />
        </span>
      </div>
    );
  }

  return (
    <button
      className={cn(
        "grid gap-1 rounded-md text-left transition",
        row.type !== "equal" ? "cursor-pointer hover:bg-slate-100" : "cursor-default",
        selected ? "bg-teal-50 ring-2 ring-teal-400/35" : "",
      )}
      disabled={row.type === "equal"}
      onClick={onSelect}
      type="button"
    >
      {row.type === "changed" ? (
        <>
          {renderLine("removed", row.leftLine, highlighted.left)}
          {renderLine("added", row.rightLine, highlighted.right)}
        </>
      ) : row.type === "removed" ? (
        renderLine("removed", row.leftLine, [{ value: row.left, changed: false }])
      ) : row.type === "added" ? (
        renderLine("added", row.rightLine, [{ value: row.right, changed: false }])
      ) : (
        renderLine("equal", row.leftLine, [{ value: row.left, changed: false }])
      )}
    </button>
  );
}

export function TextCompareTool() {
  const draft = useLocalDraft<TextCompareDraft>("text-compare", sampleDraft);
  const [rows, setRows] = useState<DiffRow[]>([]);
  const [hasCompared, setHasCompared] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const stats = useMemo(() => getStats(rows), [rows]);
  const diffRows = useMemo(() => rows.filter((row) => row.type !== "equal"), [rows]);
  const visibleRows = draft.value.showOnlyDiffs
    ? rows.filter((row) => row.type !== "equal")
    : rows;
  const selectedRow = diffRows.find((row) => row.id === selectedRowId) ?? null;
  const selectedIndex = diffRows.findIndex((row) => row.id === selectedRowId);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function updateDraft(patch: Partial<TextCompareDraft>) {
    draft.setValue({ ...draft.value, ...patch });
    if (hasCompared) {
      setIsDirty(true);
    }
  }

  function runComparison(selectFirst = false) {
    const nextRows = diffLines(draft.value.left, draft.value.right, {
      ignoreWhitespace: draft.value.ignoreWhitespace,
      ignoreCase: draft.value.ignoreCase,
    });
    setRows(nextRows);
    setHasCompared(true);
    setIsDirty(false);
    const nextDiff = nextRows.find((row) => row.type !== "equal");
    setSelectedRowId(selectFirst ? nextDiff?.id ?? null : null);
  }

  function navigateDiff(direction: "previous" | "next") {
    if (diffRows.length === 0) {
      return;
    }
    const current = selectedIndex === -1 ? 0 : selectedIndex;
    const next =
      direction === "previous"
        ? Math.max(current - 1, 0)
        : Math.min(current + 1, diffRows.length - 1);
    setSelectedRowId(diffRows[next]?.id ?? null);
  }

  function swapTexts() {
    updateDraft({
      left: draft.value.right,
      right: draft.value.left,
    });
    showToast("已交换左右文本");
  }

  function clearTexts() {
    draft.clearDraft({ ...sampleDraft, left: "", right: "" });
    setRows([]);
    setHasCompared(false);
    setIsDirty(false);
    setSelectedRowId(null);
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
        isDirty ? "注意: 文本已更新，摘要来自上次比较。" : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );
    showToast(ok ? "差异摘要已复制" : "当前浏览器不允许复制");
  }

  function mergeSelected(direction: "left-to-right" | "right-to-left") {
    if (!selectedRow) {
      return;
    }
    const merged = mergeRow(draft.value.left, draft.value.right, selectedRow, direction);
    const nextRows = diffLines(merged.left, merged.right, {
      ignoreWhitespace: draft.value.ignoreWhitespace,
      ignoreCase: draft.value.ignoreCase,
    });
    draft.setValue({ ...draft.value, left: merged.left, right: merged.right });
    setRows(nextRows);
    setSelectedRowId(nextRows.find((row) => row.type !== "equal")?.id ?? null);
    setIsDirty(false);
    showToast("已合并并刷新比较");
  }

  return (
    <section className="grid min-h-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => runComparison(true)} variant="primary">
            <GitCompareArrows size={16} />
            比较
          </Button>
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
          {isDirty ? <Badge tone="warning">文本已更新</Badge> : null}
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

      <div className="grid grid-cols-[188px_minmax(0,1fr)] gap-3 max-lg:grid-cols-1">
        <aside className="grid content-start gap-3 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
          <div className="grid gap-2">
            <span className="text-xs font-black uppercase text-slate-500">定位</span>
            <div className="grid grid-cols-2 gap-2">
              <Button
                disabled={selectedIndex <= 0}
                onClick={() => navigateDiff("previous")}
                size="sm"
              >
                <ArrowUp size={14} />
                上一条
              </Button>
              <Button
                disabled={selectedIndex >= diffRows.length - 1 || diffRows.length === 0}
                onClick={() => navigateDiff("next")}
                size="sm"
              >
                <ArrowDown size={14} />
                下一条
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <span className="text-xs font-black uppercase text-slate-500">视图</span>
            <div className="grid grid-cols-2 rounded-md border border-slate-200 bg-slate-50 p-1">
              {(["split", "unified"] as ViewMode[]).map((mode) => (
                <button
                  className={cn(
                    "rounded px-2 py-1.5 text-xs font-bold transition",
                    draft.value.viewMode === mode
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-500 hover:bg-white/70",
                  )}
                  key={mode}
                  onClick={() => updateDraft({ viewMode: mode })}
                  type="button"
                >
                  {mode === "split" ? "拆分" : "统一"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <span className="text-xs font-black uppercase text-slate-500">精度</span>
            <div className="grid rounded-md border border-slate-200 bg-slate-50 p-1">
              {(["smart", "word", "character"] as Precision[]).map((precision) => (
                <button
                  className={cn(
                    "rounded px-2 py-1.5 text-xs font-bold transition",
                    draft.value.precision === precision
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-500 hover:bg-white/70",
                  )}
                  key={precision}
                  onClick={() => updateDraft({ precision })}
                  type="button"
                >
                  {precision === "smart" ? "智能" : precision === "word" ? "单词" : "字符"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <span className="text-xs font-black uppercase text-slate-500">规则</span>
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
        </aside>

        <section className="grid min-h-[520px] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          {hasCompared ? (
            <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                <strong className="text-sm">比较结果</strong>
                {selectedRow ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      更改 {selectedIndex + 1} / {diffRows.length}
                    </span>
                    <Button onClick={() => mergeSelected("left-to-right")} size="sm">
                      合并 <ArrowRight size={14} />
                    </Button>
                    <Button onClick={() => mergeSelected("right-to-left")} size="sm">
                      <ArrowRight className="rotate-180" size={14} />
                      合并
                    </Button>
                  </div>
                ) : null}
              </div>
              <div className="grid content-start gap-1 overflow-auto p-2">
                {visibleRows.length === 0 ? (
                  <div className="grid min-h-[260px] place-items-center text-center text-sm text-slate-500">
                    <div>
                      <strong className="block text-slate-900">没有差异</strong>
                      当前文本在所选规则下完全一致。
                    </div>
                  </div>
                ) : draft.value.viewMode === "split" ? (
                  visibleRows.map((row) => (
                    <SplitRow
                      key={row.id}
                      onSelect={() => setSelectedRowId(row.id)}
                      precision={draft.value.precision}
                      row={row}
                      selected={row.id === selectedRowId}
                    />
                  ))
                ) : (
                  visibleRows.map((row) => (
                    <UnifiedRow
                      key={row.id}
                      onSelect={() => setSelectedRowId(row.id)}
                      precision={draft.value.precision}
                      row={row}
                      selected={row.id === selectedRowId}
                    />
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="grid min-h-[360px] place-items-center p-6 text-center text-sm text-slate-500">
              <div>
                <GitCompareArrows className="mx-auto mb-3 text-slate-400" size={34} />
                <strong className="block text-slate-900">粘贴文本后点击比较</strong>
                <span className="mt-1 block">结果会在这里展示，并自动保存到本地浏览器。</span>
              </div>
            </div>
          )}
        </section>
      </div>

      {toast ? (
        <div className="fixed bottom-5 right-5 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-lg">
          {toast}
        </div>
      ) : null}
    </section>
  );
}
