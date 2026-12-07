"use client";

import { RefreshIcon } from "@/components/icons/RefreshIcon";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

interface AutoModeControlsProps {
  autoMode: boolean;
  onAutoModeChange: (enabled: boolean) => void;
  randomBrushIntensity: boolean;
  onRandomBrushIntensityChange: (enabled: boolean) => void;
  fillDensity: number;
  onFillDensityChange: (density: number) => void;
  onRandomize: () => void;
}

export function AutoModeControls({
  autoMode,
  onAutoModeChange,
  randomBrushIntensity,
  onRandomBrushIntensityChange,
  fillDensity,
  onFillDensityChange,
  onRandomize,
}: AutoModeControlsProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor="auto-mode-switch"
          className="text-muted-foreground cursor-pointer text-sm leading-snug select-none"
        >
          Randomly paint empty cells
        </label>
        <Switch
          id="auto-mode-switch"
          checked={autoMode}
          onCheckedChange={onAutoModeChange}
        />
      </div>

      {autoMode && (
        <div className="bg-card/70 border-border/70 space-y-3.5 rounded-lg border p-3">
          <label className="text-foreground/90 flex w-fit cursor-pointer items-center gap-2.5 text-xs font-medium select-none">
            <Checkbox
              checked={randomBrushIntensity}
              onCheckedChange={onRandomBrushIntensityChange}
            />
            <span>Random brush intensity</span>
          </label>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span
                id="fill-density-label"
                className="text-muted-foreground text-xs font-medium"
              >
                Fill Density
              </span>
              <span className="text-foreground bg-muted/80 rounded px-1.5 py-0.5 font-mono text-xs font-medium tabular-nums">
                {fillDensity * 10}%
              </span>
            </div>
            <Slider
              aria-labelledby="fill-density-label"
              value={[fillDensity]}
              min={1}
              max={10}
              step={1}
              onValueChange={(value) =>
                onFillDensityChange(Array.isArray(value) ? value[0] : value)
              }
            />
          </div>

          <button
            type="button"
            onClick={onRandomize}
            className="border-border bg-background hover:bg-muted hover:border-muted-foreground/40 focus-visible:ring-ring/50 group flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors outline-none focus-visible:ring-2 active:scale-[0.99]"
          >
            <RefreshIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
            Regenerate
          </button>
        </div>
      )}
    </div>
  );
}
