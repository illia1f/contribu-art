"use client";

import { track } from "@vercel/analytics";
import { cn } from "@/lib/utils";

interface PaintButtonProps {
  onClick: () => void;
  disabled?: boolean;
  hasSelectedRepo?: boolean;
  selectedCount: number;
  commitCount: number;
}

export function PaintButton({
  onClick,
  disabled,
  hasSelectedRepo = true,
  selectedCount,
  commitCount,
}: PaintButtonProps) {
  const handleClick = () => {
    track("paint", { selectedCount });
    onClick();
  };

  const disabledHint = !disabled
    ? null
    : !hasSelectedRepo && selectedCount === 0
      ? "Select cells and a repository to paint"
      : !hasSelectedRepo
        ? "Select a target repository above"
        : selectedCount > 0 && commitCount === 0
          ? "Selected cells already meet this intensity"
          : "Select cells on the graph to paint";

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        className={cn(
          "focus-visible:ring-ring/60 focus-visible:ring-offset-background w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          disabled
            ? "bg-muted/60 border-border/70 text-muted-foreground cursor-not-allowed border"
            : "from-contrib-3 to-contrib-4 text-primary-foreground hover:shadow-primary/20 cursor-pointer bg-gradient-to-r shadow-xs hover:shadow-lg hover:brightness-105 active:scale-[0.99]"
        )}
      >
        <span className="flex items-center justify-center gap-2">
          <span aria-hidden="true">🎨</span>
          <span>Paint My Graph</span>
          {selectedCount > 0 && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                disabled
                  ? "bg-background/50 text-muted-foreground"
                  : "text-primary-foreground bg-black/15"
              )}
            >
              {commitCount.toLocaleString()}{" "}
              {commitCount === 1 ? "commit" : "commits"}
            </span>
          )}
        </span>
      </button>

      {disabledHint && (
        <p className="text-muted-foreground/80 text-center text-xs">
          {disabledHint}
        </p>
      )}
    </div>
  );
}
