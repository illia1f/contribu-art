import { format } from "date-fns";
import { CONTRIBUTION_LEVEL_BY_INTENSITY } from "@/config/contributions";
import type { ContributionWeek } from "@/types/contributions";
import type { PaintCell } from "@/types/paint";

/**
 * Returns the target number of commits needed to achieve a GitHub contribution
 * graph intensity level (0-4).
 */
export function getTargetCommitsForIntensity(intensity: number): number {
  return CONTRIBUTION_LEVEL_BY_INTENSITY[intensity]?.targetCommits ?? 0;
}

export function getCommitsNeeded(
  intensity: number,
  existingCount: number
): number {
  if (intensity === 0) return 0;
  return Math.max(0, getTargetCommitsForIntensity(intensity) - existingCount);
}

export function getTotalCommits(cells: readonly PaintCell[]): number {
  return cells.reduce(
    (total, { intensity, existingCount }) =>
      total + getCommitsNeeded(intensity, existingCount),
    0
  );
}

/**
 * Selects random dates with no contributions that are eligible for painting.
 *
 * @param weeks - The contribution weeks data from GitHub
 * @param fillPercentage - Percentage of empty cells to fill (0-100), default 30%
 * @returns The selected date strings
 */
export function getRandomEmptyDates(
  weeks: ContributionWeek[],
  fillPercentage: number = 30
): string[] {
  const emptyCells: string[] = [];
  const today = format(new Date(), "yyyy-MM-dd");

  weeks.forEach((week) => {
    week.contributionDays.forEach((day) => {
      if (day.contributionCount === 0 && day.date <= today) {
        emptyCells.push(day.date);
      }
    });
  });

  const cellsToFill = Math.floor(emptyCells.length * (fillPercentage / 100));

  for (let i = emptyCells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [emptyCells[i], emptyCells[j]] = [emptyCells[j], emptyCells[i]];
  }

  return emptyCells.slice(0, cellsToFill);
}
