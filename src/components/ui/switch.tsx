"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

import { cn } from "@/lib/utils";

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer border-border bg-card hover:border-muted-foreground/50 data-[checked]:border-primary data-[checked]:bg-primary focus-visible:ring-ring/50 focus-visible:ring-offset-background relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-muted-foreground/90 data-[checked]:bg-primary-foreground pointer-events-none block size-4 rounded-full shadow-xs transition-all duration-200 data-[checked]:translate-x-4.5"
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
