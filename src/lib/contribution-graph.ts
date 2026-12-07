import { format, parseISO } from "date-fns";
import type { ContributionDay, ContributionWeek } from "@/types/contributions";

export interface ContributionGridCell extends ContributionDay {
  formattedDate: string;
}

export const CELL_SIZE = 12;
export const CELL_GAP = 3;
export const CELL_WITH_GAP = CELL_SIZE + CELL_GAP;

export const DAY_LABELS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function getMonthLabelsByWeek(
  weeks: ContributionWeek[]
): Map<number, string> {
  const labels = new Map<number, string>();
  let lastMonth = -1;

  weeks.forEach((week, weekIndex) => {
    if (week.contributionDays.length > 0) {
      const firstDay = week.contributionDays[0];
      const month = parseISO(firstDay.date).getMonth();
      if (month !== lastMonth) {
        labels.set(weekIndex, MONTH_LABELS[month]);
        lastMonth = month;
      }
    }
  });

  return labels;
}

/**
 * Indexes contribution weeks into a `[dayOfWeek (0-6)][weekIndex]` matrix and
 * precomputes formatted date labels so rendering does not re-parse ISO dates
 * inside nested loops.
 */
export function buildContributionGrid(
  weeks: ContributionWeek[]
): (ContributionGridCell | undefined)[][] {
  const grid: (ContributionGridCell | undefined)[][] = Array.from(
    { length: 7 },
    () => Array<ContributionGridCell | undefined>(weeks.length)
  );

  weeks.forEach((week, weekIndex) => {
    for (const day of week.contributionDays) {
      const parsedDate = parseISO(day.date);
      const dayOfWeek = parsedDate.getDay();
      grid[dayOfWeek][weekIndex] = {
        ...day,
        formattedDate: format(parsedDate, "MMM d, yyyy"),
      };
    }
  });

  return grid;
}
