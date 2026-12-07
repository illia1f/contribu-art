"use client";

import { useState } from "react";
import type { Session } from "next-auth";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { DashboardDataProvider } from "@/providers/dashboard/DashboardDataProvider";
import {
  DashboardEditorProvider,
  useDashboardEditor,
} from "@/providers/dashboard/DashboardEditorProvider";
import {
  DashboardPaintProvider,
  useDashboardPaint,
} from "@/providers/dashboard/DashboardPaintProvider";
import {
  DashboardSelectionProvider,
  useDashboardSelection,
} from "@/providers/dashboard/DashboardSelectionProvider";
import { ConfigurationPanel } from "./ConfigurationPanel";
import { CreateRepoModal } from "./CreateRepoModal";
import { MobileTabSwitcher, type TabType } from "./MobileTabSwitcher";
import { ProgressModal } from "./ProgressModal";
import { ResultsPanel } from "./ResultsPanel";

interface DashboardProps {
  session: Session;
}

export function Dashboard({ session }: DashboardProps) {
  // Nested outer -> inner so each provider can read the ones outside it.
  return (
    <DashboardDataProvider>
      <DashboardEditorProvider accountCreatedYear={session?.accountCreatedYear}>
        <DashboardSelectionProvider>
          <DashboardPaintProvider username={session?.username}>
            <DashboardShell />
          </DashboardPaintProvider>
        </DashboardSelectionProvider>
      </DashboardEditorProvider>
    </DashboardDataProvider>
  );
}

function DashboardShell() {
  const [activeTab, setActiveTab] = useState<TabType>("config");

  const {
    showCreateModal,
    createModalKey,
    closeCreateModal,
    handleRepoCreated,
  } = useDashboardEditor();
  const { selectedCells } = useDashboardSelection();
  const {
    isPainting,
    progress,
    total,
    message,
    isDone,
    isError,
    close,
    viewProfile,
  } = useDashboardPaint();

  return (
    <>
      <MobileTabSwitcher
        activeTab={activeTab}
        onTabChange={setActiveTab}
        selectedCellCount={selectedCells.size}
      />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside
          aria-label="Graph settings"
          className={cn(
            "lg:border-border min-h-0 w-full flex-1 lg:w-72 lg:flex-none lg:border-r lg:pr-6 xl:w-80",
            activeTab === "config" ? "flex" : "hidden lg:flex"
          )}
        >
          <ConfigurationPanel />
        </aside>

        <section
          aria-label="Graph preview"
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col lg:pl-6",
            activeTab === "preview" ? "flex" : "hidden lg:flex"
          )}
        >
          <ScrollArea
            fadeEdges
            className="-mx-1 lg:-mr-3"
            contentClassName="px-1 pb-2 lg:pr-3"
            viewportProps={{
              "aria-label": "Graph preview content",
              role: "region",
            }}
          >
            <ResultsPanel />
          </ScrollArea>
        </section>
      </div>

      <CreateRepoModal
        key={createModalKey}
        isOpen={showCreateModal}
        onClose={closeCreateModal}
        onSuccess={handleRepoCreated}
        defaultName="contribu-art-graph"
      />

      <ProgressModal
        isOpen={isPainting}
        progress={progress}
        total={total}
        message={message}
        isDone={isDone}
        isError={isError}
        onClose={close}
        onViewProfile={viewProfile}
      />
    </>
  );
}
