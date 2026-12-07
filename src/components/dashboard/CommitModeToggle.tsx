"use client";

import { cn } from "@/lib/utils";
import type { CommitMode } from "@/types/paint";

interface CommitModeToggleProps {
  mode: CommitMode;
  onModeChange: (mode: CommitMode) => void;
}

export function CommitModeToggle({
  mode,
  onModeChange,
}: CommitModeToggleProps) {
  return (
    <div className="flex flex-col gap-2">
      <span
        id="commit-mode-label"
        className="text-muted-foreground text-xs font-medium"
      >
        Commit Mode
      </span>
      <div
        role="group"
        aria-labelledby="commit-mode-label"
        className="bg-card border-border/80 grid grid-cols-2 gap-1 rounded-lg border p-1"
      >
        <button
          type="button"
          onClick={() => onModeChange("incremental")}
          aria-pressed={mode === "incremental"}
          className={cn(
            "focus-visible:ring-ring/50 cursor-pointer rounded-md px-3 py-1.5 text-center text-xs font-medium transition-all outline-none focus-visible:ring-2",
            mode === "incremental"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
          )}
          title="Saves progress to the branch after each cell is painted"
        >
          Gradual
        </button>
        <button
          type="button"
          onClick={() => onModeChange("transaction")}
          aria-pressed={mode === "transaction"}
          className={cn(
            "focus-visible:ring-ring/50 cursor-pointer rounded-md px-3 py-1.5 text-center text-xs font-medium transition-all outline-none focus-visible:ring-2",
            mode === "transaction"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
          )}
          title="Updates the branch once after all cells are painted"
        >
          All at once
        </button>
      </div>
      <p className="text-muted-foreground text-xs leading-snug">
        {mode === "incremental"
          ? "Saves progress as each cell finishes so work isn't lost if interrupted"
          : "Commits become visible together only after all cells are painted"}
      </p>
    </div>
  );
}
