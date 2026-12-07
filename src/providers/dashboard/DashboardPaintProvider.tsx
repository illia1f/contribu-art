"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { usePaint } from "@/hooks/usePaint";
import { useDashboardData } from "./DashboardDataProvider";
import { useDashboardEditor } from "./DashboardEditorProvider";
import { useDashboardSelection } from "./DashboardSelectionProvider";

interface DashboardPaintValue {
  commitCount: number;
  isPainting: boolean;
  progress: number;
  total: number;
  message: string;
  isDone: boolean;
  isError: boolean;
  paint: () => void;
  close: () => void;
  viewProfile: () => void;
}

const DashboardPaintContext = createContext<DashboardPaintValue | null>(null);

export function DashboardPaintProvider({
  username,
  children,
}: React.PropsWithChildren<{ username?: string }>) {
  const { weeks, refetch } = useDashboardData();
  const { selectedRepo, commitMode } = useDashboardEditor();
  const { selectedCells, clear } = useDashboardSelection();

  const onSuccess = useCallback(() => {
    clear();
    refetch();
  }, [clear, refetch]);

  const {
    commitCount,
    isPainting,
    progress,
    total,
    message,
    isDone,
    isError,
    paint,
    close,
    viewProfile,
  } = usePaint({
    selectedCells,
    weeks,
    onSuccess,
    onPartialError: refetch,
    username,
  });

  const handlePaint = useCallback(() => {
    paint({ selectedRepo, commitMode });
  }, [paint, selectedRepo, commitMode]);

  const value = useMemo(
    () => ({
      commitCount,
      isPainting,
      progress,
      total,
      message,
      isDone,
      isError,
      paint: handlePaint,
      close,
      viewProfile,
    }),
    [
      commitCount,
      isPainting,
      progress,
      total,
      message,
      isDone,
      isError,
      handlePaint,
      close,
      viewProfile,
    ]
  );

  return (
    <DashboardPaintContext.Provider value={value}>
      {children}
    </DashboardPaintContext.Provider>
  );
}

export function useDashboardPaint() {
  const ctx = useContext(DashboardPaintContext);
  if (!ctx) {
    throw new Error(
      "useDashboardPaint must be used within a DashboardPaintProvider"
    );
  }
  return ctx;
}
