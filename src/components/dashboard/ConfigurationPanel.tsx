"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { CONTRIBUTION_COLOR_BY_INTENSITY } from "@/config/contributions";
import { cn } from "@/lib/utils";
import { useDashboardData } from "@/providers/dashboard/DashboardDataProvider";
import { useDashboardEditor } from "@/providers/dashboard/DashboardEditorProvider";
import { useDashboardPaint } from "@/providers/dashboard/DashboardPaintProvider";
import { useDashboardSelection } from "@/providers/dashboard/DashboardSelectionProvider";
import { AutoModeControls } from "./AutoModeControls";
import { CollapsibleSection } from "./CollapsibleSection";
import { ColorPicker } from "./ColorPicker";
import { CommitModeToggle } from "./CommitModeToggle";
import { PaintButton } from "./PaintButton";
import { RepoSelector } from "./RepoSelector";
import { YearSelector } from "./YearSelector";

export function ConfigurationPanel() {
  const {
    year: selectedYear,
    setYear: onYearChange,
    repositories,
    isLoadingRepos,
  } = useDashboardData();
  const {
    accountCreatedYear,
    selectedRepo,
    setSelectedRepo: onRepoChange,
    openCreateModal: onCreateRepoClick,
    commitMode,
    setCommitMode: onCommitModeChange,
  } = useDashboardEditor();
  const {
    intensity: selectedIntensity,
    setIntensity: onIntensityChange,
    selectedCells,
    autoMode,
    setAutoMode: onAutoModeChange,
    randomBrushIntensity,
    setRandomBrushIntensity,
    randomize: onRandomize,
    fillDensity,
    setFillDensity: onFillDensityChange,
  } = useDashboardSelection();
  const { commitCount, paint: onPaint } = useDashboardPaint();

  const selectedRepoName = selectedRepo
    ? (repositories.find((r) => r.full_name === selectedRepo)?.name ??
      selectedRepo)
    : null;

  return (
    <div className="flex min-h-0 w-full flex-col">
      <ScrollArea
        fadeEdges
        className="-mx-1.5 lg:-mr-4"
        contentClassName="px-1.5 pb-2 lg:pr-4"
        viewportProps={{
          "aria-label": "Configuration options",
          role: "region",
        }}
      >
        <CollapsibleSection title="Time Period" summary={selectedYear}>
          <YearSelector
            selectedYear={selectedYear}
            onYearChange={onYearChange}
            accountCreatedYear={accountCreatedYear}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Auto Mode"
          summary={
            autoMode ? (
              <span className="text-primary font-medium tabular-nums">
                {fillDensity * 10}%
              </span>
            ) : (
              "Off"
            )
          }
        >
          <AutoModeControls
            autoMode={autoMode}
            onAutoModeChange={onAutoModeChange}
            randomBrushIntensity={randomBrushIntensity}
            onRandomBrushIntensityChange={setRandomBrushIntensity}
            fillDensity={fillDensity}
            onFillDensityChange={onFillDensityChange}
            onRandomize={onRandomize}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Brush Settings"
          summary={
            <span className="flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-block size-2.5 rounded-[2px]",
                  CONTRIBUTION_COLOR_BY_INTENSITY[selectedIntensity]
                )}
              />
              <span>Level {selectedIntensity}</span>
            </span>
          }
        >
          <ColorPicker
            selectedIntensity={selectedIntensity}
            onIntensityChange={onIntensityChange}
            isOverriddenByRandom={autoMode && randomBrushIntensity}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Target Repository"
          summary={selectedRepoName ?? "None"}
        >
          <RepoSelector
            repositories={repositories}
            selectedRepo={selectedRepo}
            onRepoChange={onRepoChange}
            isLoading={isLoadingRepos}
            onCreateClick={onCreateRepoClick}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Commit Options"
          summary={commitMode === "transaction" ? "All at once" : "Gradual"}
        >
          <CommitModeToggle
            mode={commitMode}
            onModeChange={onCommitModeChange}
          />
        </CollapsibleSection>
      </ScrollArea>

      <div className="border-border/80 mt-3 shrink-0 border-t pt-3.5">
        <PaintButton
          onClick={onPaint}
          disabled={!selectedRepo || commitCount === 0}
          hasSelectedRepo={Boolean(selectedRepo)}
          selectedCount={selectedCells.size}
          commitCount={commitCount}
        />
      </div>
    </div>
  );
}
