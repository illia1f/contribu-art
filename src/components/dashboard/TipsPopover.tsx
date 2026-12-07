"use client";

import { Popover } from "@base-ui/react/popover";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { InfoIcon } from "@/components/icons/InfoIcon";
import { cn } from "@/lib/utils";

const TIPS = [
  "Click and drag on the graph to select multiple cells at once",
  "Click a selected cell again to deselect it",
  "Create a dedicated repository for your contribution art to keep real projects clean",
  "Commits may take a few minutes to appear on your GitHub profile",
  'Use "Gradual" mode (default) to save progress after each cell, or "All at once" to publish everything in a single branch update',
];

export function TipsPopover() {
  return (
    <Popover.Root>
      <Popover.Trigger
        className={cn(
          "focus-visible:ring-ring/50 flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-colors outline-none focus-visible:ring-2",
          "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          "data-[popup-open]:bg-accent/20 data-[popup-open]:text-accent"
        )}
        aria-label="Show tips"
      >
        <InfoIcon className="h-4 w-4" />
        <span>Tips</span>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="z-50"
        >
          <Popover.Popup
            className={cn(
              "bg-card border-border w-[min(20rem,calc(100vw-2rem))] rounded-lg border p-4 shadow-lg outline-none",
              "origin-[var(--transform-origin)] transition-[transform,opacity] duration-150",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              "data-[ending-style]:scale-95 data-[ending-style]:opacity-0"
            )}
          >
            <div className="mb-3 flex items-center justify-between">
              <Popover.Title className="text-foreground text-sm font-semibold">
                Quick Tips
              </Popover.Title>
              <Popover.Close
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 cursor-pointer rounded transition-colors outline-none focus-visible:ring-2"
                aria-label="Close tips"
              >
                <CloseIcon className="h-4 w-4" />
              </Popover.Close>
            </div>
            <ul className="space-y-2.5">
              {TIPS.map((tip, index) => (
                <li
                  key={index}
                  className="text-muted-foreground flex items-start gap-2 text-sm"
                >
                  <span className="text-accent mt-0.5 shrink-0">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
