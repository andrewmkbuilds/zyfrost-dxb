"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { ARCHIVE_PIECES, type ArchivePiece } from "@/data/zyfrost";

interface SelectionContextValue {
  selectedIds: string[];
  selectedPieces: ArchivePiece[];
  isDrawerOpen: boolean;
  inspectedPiece: ArchivePiece | null;
  inspectedViewIndex: number;
  isReelOpen: boolean;
  toggleSelection: (id: string) => void;
  removeSelection: (id: string) => void;
  clearSelection: () => void;
  isSelected: (id: string) => boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  inspectPiece: (piece: ArchivePiece, viewIndex?: number) => void;
  closeInspection: () => void;
  openReel: () => void;
  closeReel: () => void;
}

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function SelectionProvider({ children }: { children: React.ReactNode }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [inspectedPiece, setInspectedPiece] = useState<ArchivePiece | null>(null);
  const [inspectedViewIndex, setInspectedViewIndex] = useState(0);
  const [isReelOpen, setIsReelOpen] = useState(false);

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const removeSelection = useCallback((id: string) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const clearSelection = useCallback(() => setSelectedIds([]), []);

  const isSelected = useCallback(
    (id: string) => selectedIds.includes(id),
    [selectedIds]
  );

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const inspectPiece = useCallback((piece: ArchivePiece, viewIndex = 0) => {
    setInspectedPiece(piece);
    setInspectedViewIndex(viewIndex);
  }, []);

  const closeInspection = useCallback(() => setInspectedPiece(null), []);
  const openReel = useCallback(() => setIsReelOpen(true), []);
  const closeReel = useCallback(() => setIsReelOpen(false), []);

  const selectedPieces = ARCHIVE_PIECES.filter((p) => selectedIds.includes(p.id));

  return (
    <SelectionContext.Provider
      value={{
        selectedIds,
        selectedPieces,
        isDrawerOpen,
        inspectedPiece,
        inspectedViewIndex,
        isReelOpen,
        toggleSelection,
        removeSelection,
        clearSelection,
        isSelected,
        openDrawer,
        closeDrawer,
        inspectPiece,
        closeInspection,
        openReel,
        closeReel,
      }}
    >
      {children}
    </SelectionContext.Provider>
  );
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) {
    throw new Error("useSelection must be used within a SelectionProvider");
  }
  return ctx;
}
