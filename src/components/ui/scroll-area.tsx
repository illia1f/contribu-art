"use client";

import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";

import { cn } from "@/lib/utils";

interface ScrollAreaProps extends ScrollAreaPrimitive.Root.Props {
  viewportClassName?: string;
  contentClassName?: string;
  scrollbarClassName?: string;
  fadeEdges?: boolean;
  viewportProps?: Omit<ScrollAreaPrimitive.Viewport.Props, "className">;
}

function ScrollArea({
  className,
  viewportClassName,
  contentClassName,
  scrollbarClassName,
  fadeEdges = false,
  viewportProps,
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn(
        "relative flex min-h-0 flex-1 flex-col overflow-hidden",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className={cn(
          "focus-visible:outline-primary min-h-0 flex-1 overflow-x-hidden! overscroll-y-contain focus-visible:-outline-offset-2",
          fadeEdges && "scroll-fade-y",
          viewportClassName
        )}
        {...viewportProps}
      >
        <ScrollAreaPrimitive.Content
          data-slot="scroll-area-content"
          className={cn("w-full min-w-0!", contentClassName)}
        >
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar className={scrollbarClassName} />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "pointer-events-none z-20 flex touch-none p-0.5 opacity-0 transition-opacity duration-200 select-none",
        orientation === "vertical" &&
          "my-1 w-2.5 flex-col data-[has-overflow-y]:pointer-events-auto data-[has-overflow-y]:opacity-55",
        orientation === "horizontal" &&
          "mx-1 h-2.5 flex-row data-[has-overflow-x]:pointer-events-auto data-[has-overflow-x]:opacity-55",
        "hover:opacity-100 data-[hovering]:opacity-90 data-[scrolling]:opacity-100",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="bg-border hover:bg-muted-foreground/80 active:bg-muted-foreground relative flex-1 rounded-full transition-colors"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
