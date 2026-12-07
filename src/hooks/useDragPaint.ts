"use client";

import { useCallback, useEffect, useRef } from "react";

interface UseDragPaintArgs {
  selectedCells: Map<string, number>;
  currentIntensity: number;
  onCellToggle: (date: string, intensity: number) => void;
}

/**
 * Tracks click-and-drag painting over contribution cells without causing
 * re-renders on mouse movement.
 */
export function useDragPaint({
  selectedCells,
  currentIntensity,
  onCellToggle,
}: UseDragPaintArgs) {
  const isMouseDownRef = useRef(false);
  const paintModeRef = useRef<"add" | "remove" | null>(null);

  useEffect(() => {
    const stopPainting = () => {
      isMouseDownRef.current = false;
      paintModeRef.current = null;
    };
    window.addEventListener("mouseup", stopPainting);
    window.addEventListener("blur", stopPainting);
    return () => {
      window.removeEventListener("mouseup", stopPainting);
      window.removeEventListener("blur", stopPainting);
    };
  }, []);

  const handleMouseDown = useCallback(
    (date: string, event?: { button: number }) => {
      if (event && event.button !== 0) return;

      isMouseDownRef.current = true;
      paintModeRef.current =
        selectedCells.get(date) === currentIntensity ? "remove" : "add";
      onCellToggle(date, currentIntensity);
    },
    [selectedCells, onCellToggle, currentIntensity]
  );

  const handleMouseEnter = useCallback(
    (date: string) => {
      if (!isMouseDownRef.current || !paintModeRef.current) return;

      const existingIntensity = selectedCells.get(date);
      if (
        paintModeRef.current === "add" &&
        existingIntensity !== currentIntensity
      ) {
        onCellToggle(date, currentIntensity);
      } else if (
        paintModeRef.current === "remove" &&
        existingIntensity !== undefined
      ) {
        onCellToggle(date, 0);
      }
    },
    [selectedCells, onCellToggle, currentIntensity]
  );

  return { handleMouseDown, handleMouseEnter };
}
