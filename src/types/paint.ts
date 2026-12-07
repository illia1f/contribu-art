export type CommitMode = "incremental" | "transaction";

export interface PaintCell {
  date: string;
  intensity: number;
  existingCount: number;
}

export interface PaintRequest {
  owner: string;
  repo: string;
  cells: PaintCell[];
  /** If true, update branch after each cell; if false, update only at the end. */
  incremental?: boolean;
}

export interface PaintProgress {
  progress: number;
  total: number;
  message: string;
  done?: boolean;
  isError?: boolean;
}

export type PaintProgressCallback = (progress: PaintProgress) => void;
