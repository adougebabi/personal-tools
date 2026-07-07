import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ClipboardCopy,
  Eraser,
  GitCompareArrows,
  X,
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

type MergeDirection = "left-to-right" | "right-to-left";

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

function normalizeDraft(value: TextCompareDraft): TextCompareDraft {
  return {
    ...sampleDraft,
    ...value,
  };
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
  const isRemovedSide =
    side === "left" && (row.type === "removed" || row.type === "changed");
  const isAddedSide =
    side === "right" && (row.type === "added" || row.type === "changed");

  return (
    <div
      className={cn(
        "grid min-h-8 grid-cols-[48px_minmax(0,1fr)] rounded text-sm",
        isRemovedSide ? "bg-rose-50" : "",
        isAddedSide ? "bg-teal-50" : "",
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

function DiffBlockToolbar({
  diffCount,
  selectedIndex,
  onClearSelection,
  onMerge,
  onNavigate,
}: {
  diffCount: number;
  selectedIndex: number;
  onClearSelection: () => void;
  onMerge: (direction: MergeDirection) => void;
  onNavigate: (direction: "previous" | "next") => void;
}) {
  return (
    <div className="grid gap-3 rounded-b-md border-t border-slate-200 bg-white/96 px-3 py-2 shadow-[inset_0_1px_0_white]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <span>更改</span>
          <span className="text-slate-900">{selectedIndex + 1}</span>
          <span>的 {diffCount}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={selectedIndex <= 0}
            onClick={() => onNavigate("previous")}
            size="sm"
            variant="quiet"
          >
            <ArrowUp size={14} />
            上一个
          </Button>
          <Button
            disabled={selectedIndex >= diffCount - 1}
            onClick={() => onNavigate("next")}
            size="sm"
            variant="quiet"
          >
            <ArrowDown size={14} />
            下一个
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)] items-center gap-2">
        <div className="flex justify-end">
          <Button onClick={() => onMerge("left-to-right")} size="sm" variant="danger">
            合并
            <ArrowRight size={14} />
          </Button>
        </div>
        <button
          aria-label="取消选择"
          className="grid h-8 w-8 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          onClick={onClearSelection}
          type="button"
        >
          <X size={15} />
        </button>
        <div className="flex justify-start">
          <Button onClick={() => onMerge("right-to-left")} size="sm" variant="primary">
            <ArrowLeft size={14} />
            合并
          </Button>
        </div>
      </div>
    </div>
  );
}

function SplitRow({
  diffCount,
  onClearSelection,
  onMerge,
  onNavigate,
  onSelect,
  precision,
  row,
  selected,
  selectedIndex,
}: {
  diffCount: number;
  onClearSelection: () => void;
  onMerge: (row: DiffRow, direction: MergeDirection) => void;
  onNavigate: (direction: "previous" | "next") => void;
  onSelect: () => void;
  precision: Precision;
  row: DiffRow;
  selected: boolean;
  selectedIndex: number;
}) {
  return (
    <div
      className={cn(
        "rounded-md transition",
        selected ? "border border-teal-300 bg-white shadow-sm ring-2 ring-teal-500/20" : "",
      )}
    >
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_30px_minmax(0,1fr)] gap-1 rounded-md text-left",
          row.type !== "equal"
            ? "cursor-pointer hover:bg-slate-100"
            : "cursor-default",
          selected ? "rounded-b-none bg-white" : "",
        )}
        onClick={row.type === "equal" ? undefined : onSelect}
        onKeyDown={(event) => {
          if (row.type !== "equal" && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onSelect();
          }
        }}
        role={row.type === "equal" ? undefined : "button"}
        tabIndex={row.type === "equal" ? undefined : 0}
      >
        <DiffLine precision={precision} row={row} side="left" />
        <span className="grid place-items-center text-xs font-black text-slate-300">
          {row.type === "equal"
            ? ""
            : row.type === "added"
              ? "+"
              : row.type === "removed"
                ? "-"
                : "±"}
        </span>
        <DiffLine precision={precision} row={row} side="right" />
      </div>
      {selected ? (
        <DiffBlockToolbar
          diffCount={diffCount}
          onClearSelection={onClearSelection}
          onMerge={(direction) => onMerge(row, direction)}
          onNavigate={onNavigate}
          selectedIndex={selectedIndex}
        />
      ) : null}
    </div>
  );
}

function UnifiedRow({
  diffCount,
  onClearSelection,
  onMerge,
  onNavigate,
  onSelect,
  precision,
  row,
  selected,
  selectedIndex,
}: {
  diffCount: number;
  onClearSelection: () => void;
  onMerge: (row: DiffRow, direction: MergeDirection) => void;
  onNavigate: (direction: "previous" | "next") => void;
  onSelect: () => void;
  precision: Precision;
  row: DiffRow;
  selected: boolean;
  selectedIndex: number;
}) {
  const highlighted = getHighlightedParts(row.left, row.right, precision);

  function renderLine(
    type: "removed" | "added" | "equal",
    line: number | null,
    parts: MarkedPart[],
  ) {
    return (
      <div
        className={cn(
          "grid min-h-8 grid-cols-[28px_48px_minmax(0,1fr)] rounded text-sm",
          type === "removed" ? "bg-rose-50" : "",
          type === "added" ? "bg-teal-50" : "",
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
    <div
      className={cn(
        "rounded-md transition",
        selected ? "border border-teal-300 bg-white shadow-sm ring-2 ring-teal-500/20" : "",
      )}
    >
      <div
        className={cn(
          "grid gap-1 rounded-md text-left",
          row.type !== "equal"
            ? "cursor-pointer hover:bg-slate-100"
            : "cursor-default",
          selected ? "rounded-b-none bg-white" : "",
        )}
        onClick={row.type === "equal" ? undefined : onSelect}
        onKeyDown={(event) => {
          if (row.type !== "equal" && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onSelect();
          }
        }}
        role={row.type === "equal" ? undefined : "button"}
        tabIndex={row.type === "equal" ? undefined : 0}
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
      </div>
      {selected ? (
        <DiffBlockToolbar
          diffCount={diffCount}
          onClearSelection={onClearSelection}
          onMerge={(direction) => onMerge(row, direction)}
          onNavigate={onNavigate}
          selectedIndex={selectedIndex}
        />
      ) : null}
    </div>
  );
}

export function TextCompareTool() {
  const draft = useLocalDraft<TextCompareDraft>("text-compare", sampleDraft);
  const draftValue = normalizeDraft(draft.value);
  const [rows, setRows] = useState<DiffRow[]>([]);
  const [hasCompared, setHasCompared] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const stats = useMemo(() => getStats(rows), [rows]);
  const diffRows = useMemo(() => rows.filter((row) => row.type !== "equal"), [rows]);
  const visibleRows = draftValue.showOnlyDiffs
    ? rows.filter((row) => row.type !== "equal")
    : rows;
  const selectedIndex = diffRows.findIndex((row) => row.id === selectedRowId);

  function buildRows(value: TextCompareDraft) {
    return diffLines(value.left, value.right, {
      ignoreWhitespace: value.ignoreWhitespace,
      ignoreCase: value.ignoreCase,
    });
  }

  function firstDiffId(nextRows: DiffRow[]) {
    return nextRows.find((row) => row.type !== "equal")?.id ?? null;
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function updateDraft(
    patch: Partial<TextCompareDraft>,
    resultBehavior: "dirty" | "rerun" | "view-only" = "dirty",
  ) {
    const nextValue = normalizeDraft({ ...draftValue, ...patch });
    draft.setValue(nextValue);

    if (!hasCompared || resultBehavior === "view-only") {
      return;
    }

    if (resultBehavior === "rerun") {
      const nextRows = buildRows(nextValue);
      setRows(nextRows);
      setSelectedRowId((current) =>
        current && nextRows.some((row) => row.id === current)
          ? current
          : firstDiffId(nextRows),
      );
      setIsDirty(false);
      return;
    }

    setIsDirty(true);
  }

  function runComparison(selectFirst = false) {
    const nextRows = buildRows(draftValue);
    setRows(nextRows);
    setHasCompared(true);
    setIsDirty(false);
    setSelectedRowId(selectFirst ? firstDiffId(nextRows) : null);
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
    const nextValue = normalizeDraft({
      ...draftValue,
      left: draftValue.right,
      right: draftValue.left,
    });
    draft.setValue(nextValue);

    if (hasCompared) {
      const nextRows = buildRows(nextValue);
      setRows(nextRows);
      setSelectedRowId(firstDiffId(nextRows));
      setIsDirty(false);
    }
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

  function mergeDiff(row: DiffRow, direction: MergeDirection) {
    const currentIndex = diffRows.findIndex((item) => item.id === row.id);
    const merged = mergeRow(draftValue.left, draftValue.right, row, direction);
    const nextValue = normalizeDraft({
      ...draftValue,
      left: merged.left,
      right: merged.right,
    });
    const nextRows = buildRows(nextValue);
    const nextDiffRows = nextRows.filter((item) => item.type !== "equal");
    const nextIndex =
      currentIndex === -1 ? 0 : Math.min(currentIndex, nextDiffRows.length - 1);

    draft.setValue(nextValue);
    setRows(nextRows);
    setSelectedRowId(nextDiffRows[nextIndex]?.id ?? null);
    setIsDirty(false);
    showToast("已合并并刷新比较");
  }

  return (
    <section className="grid min-h-0 content-start gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => runComparison(true)} variant="primary">
            <GitCompareArrows size={16} />
            比对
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

      {hasCompared ? (
        <section className="grid min-h-[520px] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)]">
            <div className="grid gap-3 border-b border-slate-200 bg-slate-50 px-3 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <strong className="block text-sm text-slate-950">比对结果</strong>
                  <span className="text-xs font-bold text-slate-500">
                    {diffRows.length > 0
                      ? `更改 ${selectedIndex === -1 ? 0 : selectedIndex + 1} / ${diffRows.length}`
                      : "没有差异"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    disabled={selectedIndex <= 0}
                    onClick={() => navigateDiff("previous")}
                    size="sm"
                    variant="quiet"
                  >
                    <ArrowUp size={14} />
                    上一条
                  </Button>
                  <Button
                    disabled={
                      selectedIndex >= diffRows.length - 1 || diffRows.length === 0
                    }
                    onClick={() => navigateDiff("next")}
                    size="sm"
                    variant="quiet"
                  >
                    <ArrowDown size={14} />
                    下一条
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex rounded-md border border-slate-200 bg-white p-1 shadow-sm">
                  {(["split", "unified"] as ViewMode[]).map((mode) => (
                    <button
                      className={cn(
                        "rounded px-3 py-1.5 text-xs font-bold transition",
                        draftValue.viewMode === mode
                          ? "bg-slate-900 text-white"
                          : "text-slate-500 hover:bg-slate-100",
                      )}
                      key={mode}
                      onClick={() => updateDraft({ viewMode: mode }, "view-only")}
                      type="button"
                    >
                      {mode === "split" ? "拆分" : "统一"}
                    </button>
                  ))}
                </div>
                <div className="flex rounded-md border border-slate-200 bg-white p-1 shadow-sm">
                  {(["smart", "word", "character"] as Precision[]).map((precision) => (
                    <button
                      className={cn(
                        "rounded px-3 py-1.5 text-xs font-bold transition",
                        draftValue.precision === precision
                          ? "bg-slate-900 text-white"
                          : "text-slate-500 hover:bg-slate-100",
                      )}
                      key={precision}
                      onClick={() => updateDraft({ precision }, "view-only")}
                      type="button"
                    >
                      {precision === "smart"
                        ? "智能"
                        : precision === "word"
                          ? "单词"
                          : "字符"}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    checked={draftValue.ignoreWhitespace}
                    onChange={(event) =>
                      updateDraft({ ignoreWhitespace: event.target.checked }, "rerun")
                    }
                    type="checkbox"
                  />
                  忽略首尾空白
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    checked={draftValue.ignoreCase}
                    onChange={(event) =>
                      updateDraft({ ignoreCase: event.target.checked }, "rerun")
                    }
                    type="checkbox"
                  />
                  忽略大小写
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    checked={draftValue.showOnlyDiffs}
                    onChange={(event) =>
                      updateDraft({ showOnlyDiffs: event.target.checked }, "view-only")
                    }
                    type="checkbox"
                  />
                  只看差异
                </label>
              </div>
            </div>
            <div className="grid content-start gap-2 overflow-auto p-2">
              {visibleRows.length === 0 ? (
                <div className="grid min-h-[260px] place-items-center text-center text-sm text-slate-500">
                  <div>
                    <strong className="block text-slate-900">没有差异</strong>
                    当前文本在所选规则下完全一致。
                  </div>
                </div>
              ) : draftValue.viewMode === "split" ? (
                visibleRows.map((row) => (
                  <SplitRow
                    diffCount={diffRows.length}
                    key={row.id}
                    onClearSelection={() => setSelectedRowId(null)}
                    onMerge={mergeDiff}
                    onNavigate={navigateDiff}
                    onSelect={() => setSelectedRowId(row.id)}
                    precision={draftValue.precision}
                    row={row}
                    selected={row.id === selectedRowId}
                    selectedIndex={selectedIndex}
                  />
                ))
              ) : (
                visibleRows.map((row) => (
                  <UnifiedRow
                    diffCount={diffRows.length}
                    key={row.id}
                    onClearSelection={() => setSelectedRowId(null)}
                    onMerge={mergeDiff}
                    onNavigate={navigateDiff}
                    onSelect={() => setSelectedRowId(row.id)}
                    precision={draftValue.precision}
                    row={row}
                    selected={row.id === selectedRowId}
                    selectedIndex={selectedIndex}
                  />
                ))
              )}
            </div>
          </div>
        </section>
      ) : null}

      <div className="grid grid-cols-2 gap-3 max-xl:grid-cols-1">
        <label className="grid min-h-[300px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <span className="flex min-h-11 items-center justify-between border-b border-slate-200 bg-slate-50 px-3 text-sm font-bold">
            原始文本
            <small className="font-semibold text-slate-500">
              {lineMeta(draftValue.left)}
            </small>
          </span>
          <textarea
            className="min-h-[260px] resize-y border-0 bg-white p-3 font-mono text-sm leading-relaxed outline-none focus:ring-2 focus:ring-slate-400/25"
            onChange={(event) => updateDraft({ left: event.target.value })}
            spellCheck={false}
            value={draftValue.left}
          />
        </label>
        <label className="grid min-h-[300px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <span className="flex min-h-11 items-center justify-between border-b border-slate-200 bg-slate-50 px-3 text-sm font-bold">
            更改后文本
            <small className="font-semibold text-slate-500">
              {lineMeta(draftValue.right)}
            </small>
          </span>
          <textarea
            className="min-h-[260px] resize-y border-0 bg-white p-3 font-mono text-sm leading-relaxed outline-none focus:ring-2 focus:ring-slate-400/25"
            onChange={(event) => updateDraft({ right: event.target.value })}
            spellCheck={false}
            value={draftValue.right}
          />
        </label>
      </div>

      {toast ? (
        <div className="fixed bottom-5 right-5 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-lg">
          {toast}
        </div>
      ) : null}
    </section>
  );
}
