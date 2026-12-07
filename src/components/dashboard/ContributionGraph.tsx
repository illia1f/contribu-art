"use client";

import { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CONTRIBUTION_COLOR_BY_GITHUB_LEVEL,
  CONTRIBUTION_COLOR_BY_INTENSITY,
  CONTRIBUTION_LEVELS,
} from "@/config/contributions";
import { useDragPaint } from "@/hooks/useDragPaint";
import {
  buildContributionGrid,
  CELL_GAP,
  CELL_SIZE,
  CELL_WITH_GAP,
  DAY_LABELS,
  getMonthLabelsByWeek,
} from "@/lib/contribution-graph";
import { cn } from "@/lib/utils";
import type { ContributionWeek } from "@/types/contributions";
import { ContributionGraphSkeleton } from "./ContributionGraphSkeleton";

interface ContributionGraphProps {
  weeks: ContributionWeek[];
  selectedCells: Map<string, number>;
  onCellToggle: (date: string, intensity: number) => void;
  currentIntensity: number;
  isLoading?: boolean;
}

export function ContributionGraph({
  weeks,
  selectedCells,
  onCellToggle,
  currentIntensity,
  isLoading,
}: ContributionGraphProps) {
  const { handleMouseDown, handleMouseEnter } = useDragPaint({
    selectedCells,
    currentIntensity,
    onCellToggle,
  });

  const monthLabelsByWeek = useMemo(() => getMonthLabelsByWeek(weeks), [weeks]);
  const grid = useMemo(() => buildContributionGrid(weeks), [weeks]);

  if (isLoading) {
    return <ContributionGraphSkeleton />;
  }

  return (
    <div className="bg-background border-border rounded-lg border p-5 select-none">
      <div className="overflow-x-auto">
        <Table className="w-auto border-collapse border-none!">
          <TableHeader className="border-none!">
            <TableRow className="border-none! hover:bg-transparent!">
              <TableHead className="h-6 w-[30px] border-none! p-0" />
              {weeks.map((_, weekIndex) => {
                const monthLabel = monthLabelsByWeek.get(weekIndex);
                return (
                  <TableHead
                    key={weekIndex}
                    className="text-muted-foreground relative h-6 overflow-visible border-none! p-0 pb-1 text-[11px] font-normal"
                    style={{
                      width: CELL_WITH_GAP,
                      minWidth: CELL_WITH_GAP,
                    }}
                  >
                    {monthLabel && (
                      <span className="absolute bottom-1 left-0 whitespace-nowrap">
                        {monthLabel}
                      </span>
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody className="border-none!">
            {grid.map((rowDays, dayIndex) => (
              <TableRow
                key={dayIndex}
                className="border-none! hover:bg-transparent!"
                style={{ height: CELL_WITH_GAP }}
              >
                <TableCell className="text-muted-foreground border-none! p-0 pr-2 text-right align-middle text-[11px] leading-[13px]">
                  {dayIndex % 2 === 1 ? DAY_LABELS[dayIndex] : ""}
                </TableCell>
                {rowDays.map((day, weekIndex) => {
                  if (!day) {
                    return (
                      <TableCell
                        key={`${weekIndex}-${dayIndex}`}
                        className="border-none! p-0"
                        style={{
                          width: CELL_WITH_GAP,
                          height: CELL_WITH_GAP,
                        }}
                      >
                        <div
                          style={{
                            width: CELL_SIZE,
                            height: CELL_SIZE,
                            margin: CELL_GAP / 2,
                          }}
                        />
                      </TableCell>
                    );
                  }

                  const paintIntensity = selectedCells.get(day.date);
                  const isSelected = paintIntensity !== undefined;
                  const displayColor = isSelected
                    ? CONTRIBUTION_COLOR_BY_INTENSITY[paintIntensity]
                    : CONTRIBUTION_COLOR_BY_GITHUB_LEVEL[day.contributionLevel];
                  const cellLabel = `${day.formattedDate}: ${day.contributionCount} contributions${isSelected ? " (selected)" : ""}`;

                  return (
                    <TableCell
                      key={day.date}
                      className="border-none! p-0"
                      style={{
                        width: CELL_WITH_GAP,
                        height: CELL_WITH_GAP,
                      }}
                    >
                      <button
                        type="button"
                        aria-label={cellLabel}
                        onMouseDown={(e) => handleMouseDown(day.date, e)}
                        onMouseEnter={() => handleMouseEnter(day.date)}
                        onKeyDown={(e) => {
                          if (
                            (e.key === "Enter" || e.key === " ") &&
                            !e.repeat
                          ) {
                            e.preventDefault();
                            onCellToggle(day.date, currentIntensity);
                          }
                        }}
                        className={cn(
                          "block rounded-[2px] transition-all duration-75 outline-none",
                          "ring-1 ring-inset",
                          "focus-visible:ring-ring focus-visible:relative focus-visible:z-20 focus-visible:ring-2",
                          displayColor,
                          isSelected
                            ? "relative z-10 ring-1 ring-yellow-400"
                            : "ring-white/20 dark:ring-white/20",
                          "hover:ring-white/45"
                        )}
                        style={{
                          width: CELL_SIZE,
                          height: CELL_SIZE,
                          margin: CELL_GAP / 2,
                        }}
                        title={cellLabel}
                      />
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="text-muted-foreground mt-3 flex items-center justify-end gap-1.5 text-xs">
        <span className="mr-1">Less</span>
        {CONTRIBUTION_LEVELS.map(({ level, colorClass }) => (
          <div
            key={level}
            className={cn(
              "rounded-[2px] ring-1 ring-white/20 ring-inset",
              colorClass
            )}
            style={{ width: CELL_SIZE, height: CELL_SIZE }}
          />
        ))}
        <span className="ml-1">More</span>
      </div>
    </div>
  );
}
