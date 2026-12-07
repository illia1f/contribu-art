"use client";

import { CheckIcon } from "@/components/icons/CheckIcon";
import {
  CONTRIBUTION_COLOR_BY_INTENSITY,
  CONTRIBUTION_LEVEL_BY_INTENSITY,
  PAINTABLE_INTENSITIES,
} from "@/config/contributions";
import { getTargetCommitsForIntensity } from "@/lib/contributions";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  selectedIntensity: number;
  onIntensityChange: (intensity: number) => void;
  isOverriddenByRandom?: boolean;
}

export function ColorPicker({
  selectedIntensity,
  onIntensityChange,
  isOverriddenByRandom = false,
}: ColorPickerProps) {
  const selectedCommitCount = getTargetCommitsForIntensity(selectedIntensity);
  const selectedLabel =
    CONTRIBUTION_LEVEL_BY_INTENSITY[selectedIntensity]?.brushLabel ?? "";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span
          id="intensity-label"
          className="text-muted-foreground text-xs font-medium"
        >
          Intensity
        </span>
        <span className="text-muted-foreground text-xs tabular-nums">
          <span className="text-foreground/90 font-medium">
            {selectedLabel}
          </span>{" "}
          &middot; {selectedCommitCount}{" "}
          {selectedCommitCount === 1 ? "commit" : "commits"}
        </span>
      </div>

      <div
        role="group"
        aria-labelledby="intensity-label"
        className="grid grid-cols-4 gap-2"
      >
        {PAINTABLE_INTENSITIES.map((intensity) => {
          const isSelected = selectedIntensity === intensity;
          const useDarkCheck = intensity >= 3;
          const label =
            CONTRIBUTION_LEVEL_BY_INTENSITY[intensity]?.brushLabel ?? "";

          return (
            <button
              key={intensity}
              type="button"
              onClick={() => onIntensityChange(intensity)}
              aria-pressed={isSelected}
              title={`${label} (target: ${getTargetCommitsForIntensity(intensity)} commits)`}
              className={cn(
                "focus-visible:ring-ring/60 focus-visible:ring-offset-background flex h-9 cursor-pointer items-center justify-center rounded-md border border-white/10 transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                CONTRIBUTION_COLOR_BY_INTENSITY[intensity],
                isSelected
                  ? "ring-offset-background ring-2 ring-white/90 ring-offset-2"
                  : "hover:brightness-110 active:scale-95"
              )}
              aria-label={`${label} intensity`}
            >
              {isSelected && (
                <CheckIcon
                  className={cn(
                    "h-4 w-4 stroke-[2.5]",
                    useDarkCheck ? "text-primary-foreground" : "text-white"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>

      {isOverriddenByRandom && (
        <p className="text-muted-foreground text-xs leading-snug">
          Auto Mode uses random intensities; brush applies to manual edits.
        </p>
      )}
    </div>
  );
}
