export type DiffType = "equal" | "added" | "removed" | "changed";
export type ViewMode = "split" | "unified";
export type Precision = "smart" | "word" | "character";

export type DiffOptions = {
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
};

export type DiffRow = {
  id: string;
  type: DiffType;
  left: string;
  right: string;
  leftLine: number | null;
  rightLine: number | null;
  leftIndex: number;
  rightIndex: number;
};

export type DiffStats = {
  same: number;
  added: number;
  removed: number;
  changed: number;
};

export type MarkedPart = {
  value: string;
  changed: boolean;
};
