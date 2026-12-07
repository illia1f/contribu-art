import type { ContributionLevel, IntensityLevel } from "@/types/contributions";

export interface ContributionLevelMeta {
  level: IntensityLevel;
  githubLevel: ContributionLevel;
  name: string;
  brushLabel: string;
  targetCommits: number;
  colorClass: string;
  description: string;
}

/**
 * Single source of truth for GitHub contribution graph intensity levels.
 *
 * GitHub uses a relative percentile-based system based on quartiles of personal
 * daily maximum contributions. Target commit counts here are calibrated to push
 * a day reliably into the corresponding quartile.
 */
export const CONTRIBUTION_LEVELS: readonly ContributionLevelMeta[] = [
  {
    level: 0,
    githubLevel: "NONE",
    name: "None",
    brushLabel: "Clear",
    targetCommits: 0,
    colorClass: "bg-contrib-0",
    description: "No commits required",
  },
  {
    level: 1,
    githubLevel: "FIRST_QUARTILE",
    name: "Light",
    brushLabel: "Light",
    targetCommits: 1,
    colorClass: "bg-contrib-1",
    description: "Requires 1-4 commits",
  },
  {
    level: 2,
    githubLevel: "SECOND_QUARTILE",
    name: "Medium",
    brushLabel: "Medium",
    targetCommits: 5,
    colorClass: "bg-contrib-2",
    description: "Requires 5-9 commits",
  },
  {
    level: 3,
    githubLevel: "THIRD_QUARTILE",
    name: "High",
    brushLabel: "High",
    targetCommits: 10,
    colorClass: "bg-contrib-3",
    description: "Requires 10-14 commits",
  },
  {
    level: 4,
    githubLevel: "FOURTH_QUARTILE",
    name: "Max",
    brushLabel: "Max",
    targetCommits: 15,
    colorClass: "bg-contrib-4",
    description: "Requires 15+ commits",
  },
] as const;

export const PAINTABLE_INTENSITIES = [1, 2, 3, 4] as const;

export const CONTRIBUTION_COLOR_BY_GITHUB_LEVEL: Record<
  ContributionLevel,
  string
> = {
  NONE: "bg-contrib-0",
  FIRST_QUARTILE: "bg-contrib-1",
  SECOND_QUARTILE: "bg-contrib-2",
  THIRD_QUARTILE: "bg-contrib-3",
  FOURTH_QUARTILE: "bg-contrib-4",
};

export const CONTRIBUTION_COLOR_BY_INTENSITY: Record<number, string> = {
  0: "bg-contrib-0",
  1: "bg-contrib-1",
  2: "bg-contrib-2",
  3: "bg-contrib-3",
  4: "bg-contrib-4",
};

export const CONTRIBUTION_LEVEL_BY_INTENSITY: Record<
  number,
  ContributionLevelMeta
> = Object.fromEntries(
  CONTRIBUTION_LEVELS.map((entry) => [entry.level, entry])
);
