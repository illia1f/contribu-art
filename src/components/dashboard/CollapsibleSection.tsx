"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/icons/ChevronDownIcon";
import { cn } from "@/lib/utils";

interface CollapsibleSectionProps {
  title: string;
  summary?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function CollapsibleSection({
  title,
  summary,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-border/70 border-b last:border-b-0 first:[&>button]:pt-1">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="hover:bg-muted/40 focus-visible:ring-ring/50 group -mx-1.5 flex w-[calc(100%+0.75rem)] cursor-pointer items-center justify-between gap-2 rounded-md px-1.5 py-2.5 text-left transition-colors outline-none focus-visible:ring-2"
      >
        <h3 className="text-foreground text-sm font-medium">{title}</h3>
        <div className="flex min-w-0 items-center gap-2">
          {!isOpen && summary && (
            <span className="text-muted-foreground block max-w-32 truncate text-xs">
              {summary}
            </span>
          )}
          <ChevronDownIcon
            className={cn(
              "text-muted-foreground group-hover:text-foreground h-4 w-4 shrink-0 transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </div>
      </button>
      <div
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={cn(
          "-mx-1 grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="px-1 pt-1 pb-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
