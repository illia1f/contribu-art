"use client";

import { useState } from "react";
import { Select } from "@base-ui/react/select";
import { CheckIcon } from "@/components/icons/CheckIcon";
import { ChevronDownIcon } from "@/components/icons/ChevronDownIcon";
import { cn } from "@/lib/utils";

interface YearSelectorProps {
  selectedYear: number;
  onYearChange: (year: number) => void;
  accountCreatedYear?: number;
}

export function YearSelector({
  selectedYear,
  onYearChange,
  accountCreatedYear,
}: YearSelectorProps) {
  const [open, setOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const hasValidCreatedYear =
    accountCreatedYear && accountCreatedYear < currentYear;
  const startYear = hasValidCreatedYear ? accountCreatedYear : currentYear - 9;
  const yearCount = currentYear - startYear + 1;
  const years = Array.from({ length: yearCount }, (_, i) => currentYear - i);

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="year-select-trigger"
        className="text-muted-foreground text-xs font-medium"
      >
        Year
      </label>
      <Select.Root
        value={selectedYear.toString()}
        onValueChange={(value) => {
          if (value) onYearChange(parseInt(value, 10));
        }}
        open={open}
        onOpenChange={setOpen}
      >
        <Select.Trigger
          id="year-select-trigger"
          className={cn(
            "w-full rounded-md px-3 py-2",
            "bg-card border-border hover:border-muted-foreground/40 border transition-colors",
            "text-foreground text-left text-sm tabular-nums",
            "focus-visible:ring-ring/50 focus-visible:border-ring focus-visible:ring-2 focus-visible:outline-none",
            "cursor-pointer",
            "flex items-center justify-between gap-2",
            "min-w-[100px]"
          )}
        >
          <Select.Value className="truncate">{selectedYear}</Select.Value>
          <Select.Icon className="text-muted-foreground shrink-0">
            <ChevronDownIcon
              className={cn(
                "h-4 w-4 transition-transform duration-200",
                open && "rotate-180"
              )}
            />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Positioner
            sideOffset={4}
            side="bottom"
            align="start"
            alignItemWithTrigger={false}
            className="z-50"
          >
            <Select.Popup
              className={cn(
                "bg-popover border-border rounded-md border shadow-lg",
                "min-w-[var(--anchor-width)]",
                "max-h-[300px]",
                "flex flex-col",
                "overflow-hidden"
              )}
            >
              <Select.List className="overflow-y-auto p-1">
                {years.map((year) => (
                  <Select.Item
                    key={year}
                    value={year.toString()}
                    className={cn(
                      "cursor-pointer rounded-md px-3 py-2 text-sm",
                      "text-foreground",
                      "hover:bg-muted",
                      "focus:bg-muted focus:outline-none",
                      "data-[selected]:bg-primary/10 data-[selected]:text-primary",
                      "flex items-center justify-between gap-2"
                    )}
                  >
                    <Select.ItemText>{year}</Select.ItemText>
                    <Select.ItemIndicator className="shrink-0">
                      <CheckIcon className="h-4 w-4" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
