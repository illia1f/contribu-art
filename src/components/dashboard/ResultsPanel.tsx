"use client";

import { AlertTriangleIcon } from "@/components/icons/AlertTriangleIcon";
import { CONTRIBUTION_LEVELS } from "@/config/contributions";
import { useDashboardData } from "@/providers/dashboard/DashboardDataProvider";
import { useDashboardSelection } from "@/providers/dashboard/DashboardSelectionProvider";
import { ContributionGraph } from "./ContributionGraph";
import { TipsPopover } from "./TipsPopover";

export function ResultsPanel() {
  const { weeks, isLoadingGraph } = useDashboardData();
  const {
    selectedCells,
    toggleCell: onCellToggle,
    intensity: currentIntensity,
    clear: onClearSelection,
  } = useDashboardSelection();

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-muted-foreground text-sm">
            Click and drag to select cells
          </p>

          <div className="flex items-center gap-3">
            {selectedCells.size > 0 && (
              <>
                <span className="text-muted-foreground text-sm tabular-nums">
                  <span className="text-foreground font-medium">
                    {selectedCells.size}
                  </span>{" "}
                  {selectedCells.size === 1 ? "cell" : "cells"} selected
                </span>
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="text-accent hover:text-accent/80 focus-visible:ring-ring/50 cursor-pointer rounded px-1 py-0.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2"
                >
                  Clear
                </button>
                <span className="text-border">|</span>
              </>
            )}

            <TipsPopover />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <ContributionGraph
            weeks={weeks}
            selectedCells={selectedCells}
            onCellToggle={onCellToggle}
            currentIntensity={currentIntensity}
            isLoading={isLoadingGraph}
          />
        </div>
      </div>

      <div className="border-border mt-8 border-t pt-6">
        <h3 className="text-foreground mb-4 text-sm font-medium">
          Contribution Levels
        </h3>

        <div className="mb-5 flex flex-wrap gap-3">
          {CONTRIBUTION_LEVELS.map((entry) => (
            <div
              key={entry.level}
              title={entry.description}
              className="bg-muted/30 border-border flex cursor-default items-center gap-2 rounded-full border px-3 py-1.5"
            >
              <div
                className={`h-4 w-4 rounded-sm ${entry.colorClass} border-border-muted border`}
              />
              <span className="text-muted-foreground text-xs">
                {entry.name}
              </span>
              <span className="text-foreground/70 font-mono text-xs">
                {entry.targetCommits}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-warning/10 border-warning/20 rounded-md border p-3">
          <div className="flex items-start gap-2">
            <AlertTriangleIcon className="text-warning mt-0.5 h-4 w-4 shrink-0" />
            <div className="flex-1">
              <div className="text-warning mb-1 text-xs font-medium">
                Color Accuracy Note
              </div>
              <div className="text-warning/90 text-xs">
                GitHub uses a relative percentile-based system to determine
                colors. The colors shown here may not exactly match your GitHub
                profile as they depend on your personal contribution history.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
