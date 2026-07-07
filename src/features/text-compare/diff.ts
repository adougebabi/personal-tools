import type {
  DiffOptions,
  DiffRow,
  DiffStats,
  MarkedPart,
  Precision,
} from "@/features/text-compare/types";

export function splitLines(text: string) {
  if (text.length === 0) {
    return [];
  }
  return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
}

export function joinLines(lines: string[]) {
  return lines.join("\n");
}

function normalizeLine(line: string, options: DiffOptions) {
  let result = line;
  if (options.ignoreWhitespace) {
    result = result.trim();
  }
  if (options.ignoreCase) {
    result = result.toLocaleLowerCase();
  }
  return result;
}

function buildLcsTable<T>(left: T[], right: T[]) {
  const table = Array.from({ length: left.length + 1 }, () =>
    Array(right.length + 1).fill(0),
  );

  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      table[i][j] =
        left[i] === right[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  return table;
}

type Operation = Omit<DiffRow, "id">;

function pairChangedLines(operations: Operation[]) {
  const rows: Operation[] = [];

  for (let index = 0; index < operations.length; index += 1) {
    const current = operations[index];
    const next = operations[index + 1];

    if (current.type === "removed" && next?.type === "added") {
      rows.push({
        type: "changed",
        left: current.left,
        right: next.right,
        leftLine: current.leftLine,
        rightLine: next.rightLine,
        leftIndex: current.leftIndex,
        rightIndex: next.rightIndex,
      });
      index += 1;
      continue;
    }

    if (current.type === "added" && next?.type === "removed") {
      rows.push({
        type: "changed",
        left: next.left,
        right: current.right,
        leftLine: next.leftLine,
        rightLine: current.rightLine,
        leftIndex: next.leftIndex,
        rightIndex: current.rightIndex,
      });
      index += 1;
      continue;
    }

    rows.push(current);
  }

  return rows;
}

function assignIds(rows: Operation[]): DiffRow[] {
  return rows.map((row, index) => ({
    ...row,
    id: [
      "row",
      index,
      row.type,
      row.leftIndex,
      row.rightIndex,
      row.leftLine ?? "x",
      row.rightLine ?? "x",
    ].join("-"),
  }));
}

export function diffLines(leftRaw: string, rightRaw: string, options: DiffOptions) {
  const leftLines = splitLines(leftRaw);
  const rightLines = splitLines(rightRaw);
  const leftComparable = leftLines.map((line) => normalizeLine(line, options));
  const rightComparable = rightLines.map((line) => normalizeLine(line, options));
  const table = buildLcsTable(leftComparable, rightComparable);
  const operations: Operation[] = [];
  let i = 0;
  let j = 0;

  while (i < leftLines.length && j < rightLines.length) {
    if (leftComparable[i] === rightComparable[j]) {
      operations.push({
        type: "equal",
        left: leftLines[i],
        right: rightLines[j],
        leftLine: i + 1,
        rightLine: j + 1,
        leftIndex: i,
        rightIndex: j,
      });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      operations.push({
        type: "removed",
        left: leftLines[i],
        right: "",
        leftLine: i + 1,
        rightLine: null,
        leftIndex: i,
        rightIndex: j,
      });
      i += 1;
    } else {
      operations.push({
        type: "added",
        left: "",
        right: rightLines[j],
        leftLine: null,
        rightLine: j + 1,
        leftIndex: i,
        rightIndex: j,
      });
      j += 1;
    }
  }

  while (i < leftLines.length) {
    operations.push({
      type: "removed",
      left: leftLines[i],
      right: "",
      leftLine: i + 1,
      rightLine: null,
      leftIndex: i,
      rightIndex: j,
    });
    i += 1;
  }

  while (j < rightLines.length) {
    operations.push({
      type: "added",
      left: "",
      right: rightLines[j],
      leftLine: null,
      rightLine: j + 1,
      leftIndex: i,
      rightIndex: j,
    });
    j += 1;
  }

  return assignIds(pairChangedLines(operations));
}

export function getStats(rows: DiffRow[]): DiffStats {
  return rows.reduce(
    (stats, row) => {
      if (row.type === "equal") {
        stats.same += 1;
      } else if (row.type === "added") {
        stats.added += 1;
      } else if (row.type === "removed") {
        stats.removed += 1;
      } else {
        stats.changed += 1;
      }
      return stats;
    },
    { same: 0, added: 0, removed: 0, changed: 0 },
  );
}

function compactParts(parts: MarkedPart[]) {
  return parts.reduce<MarkedPart[]>((result, part) => {
    const last = result[result.length - 1];
    if (last?.changed === part.changed) {
      last.value += part.value;
    } else {
      result.push({ ...part });
    }
    return result;
  }, []);
}

function markRange(units: string[], start: number, end: number) {
  return compactParts(
    units.map((unit, index) => ({
      value: unit,
      changed: index >= start && index < end,
    })),
  );
}

function highlightSmart(left: string, right: string) {
  if (!left || !right || left === right) {
    return {
      left: [{ value: left, changed: false }],
      right: [{ value: right, changed: false }],
    };
  }

  const leftUnits = Array.from(left);
  const rightUnits = Array.from(right);
  let prefix = 0;
  const maxPrefix = Math.min(leftUnits.length, rightUnits.length);
  while (prefix < maxPrefix && leftUnits[prefix] === rightUnits[prefix]) {
    prefix += 1;
  }

  let leftSuffix = leftUnits.length - 1;
  let rightSuffix = rightUnits.length - 1;
  while (
    leftSuffix >= prefix &&
    rightSuffix >= prefix &&
    leftUnits[leftSuffix] === rightUnits[rightSuffix]
  ) {
    leftSuffix -= 1;
    rightSuffix -= 1;
  }

  return {
    left: markRange(leftUnits, prefix, leftSuffix + 1),
    right: markRange(rightUnits, prefix, rightSuffix + 1),
  };
}

function tokenizeWords(value: string) {
  return (
    value.match(/\s+|[\p{Script=Han}]+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]+/gu) ??
    []
  );
}

function tokenizeCharacters(value: string) {
  return Array.from(value);
}

function isWhitespace(value: string) {
  return /^\s+$/.test(value);
}

function highlightByTokens(
  left: string,
  right: string,
  tokenizer: (value: string) => string[],
) {
  if (!left || !right || left === right) {
    return {
      left: [{ value: left, changed: false }],
      right: [{ value: right, changed: false }],
    };
  }

  const leftTokens = tokenizer(left);
  const rightTokens = tokenizer(right);
  const table = buildLcsTable(leftTokens, rightTokens);
  const leftParts: MarkedPart[] = [];
  const rightParts: MarkedPart[] = [];
  let i = 0;
  let j = 0;

  while (i < leftTokens.length && j < rightTokens.length) {
    if (leftTokens[i] === rightTokens[j]) {
      leftParts.push({ value: leftTokens[i], changed: false });
      rightParts.push({ value: rightTokens[j], changed: false });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      leftParts.push({
        value: leftTokens[i],
        changed: !isWhitespace(leftTokens[i]),
      });
      i += 1;
    } else {
      rightParts.push({
        value: rightTokens[j],
        changed: !isWhitespace(rightTokens[j]),
      });
      j += 1;
    }
  }

  while (i < leftTokens.length) {
    leftParts.push({ value: leftTokens[i], changed: !isWhitespace(leftTokens[i]) });
    i += 1;
  }

  while (j < rightTokens.length) {
    rightParts.push({
      value: rightTokens[j],
      changed: !isWhitespace(rightTokens[j]),
    });
    j += 1;
  }

  return {
    left: compactParts(leftParts),
    right: compactParts(rightParts),
  };
}

export function getHighlightedParts(
  left: string,
  right: string,
  precision: Precision,
) {
  if (precision === "word") {
    return highlightByTokens(left, right, tokenizeWords);
  }
  if (precision === "character") {
    return highlightByTokens(left, right, tokenizeCharacters);
  }
  return highlightSmart(left, right);
}

export function mergeRow(
  leftText: string,
  rightText: string,
  row: DiffRow,
  direction: "left-to-right" | "right-to-left",
) {
  const leftLines = splitLines(leftText);
  const rightLines = splitLines(rightText);

  if (direction === "left-to-right") {
    if (row.type === "changed") {
      rightLines[row.rightIndex] = row.left;
    } else if (row.type === "removed") {
      rightLines.splice(row.rightIndex, 0, row.left);
    } else if (row.type === "added") {
      rightLines.splice(row.rightIndex, 1);
    }
  } else if (row.type === "changed") {
    leftLines[row.leftIndex] = row.right;
  } else if (row.type === "added") {
    leftLines.splice(row.leftIndex, 0, row.right);
  } else if (row.type === "removed") {
    leftLines.splice(row.leftIndex, 1);
  }

  return {
    left: joinLines(leftLines),
    right: joinLines(rightLines),
  };
}
