import React from "react";
import { SelectionProvider } from "@/hooks/useSelectionStore";
import { SmoothScrollProvider } from "@/components/core/SmoothScrollProvider";
import { InteractiveGridBg } from "@/components/core/InteractiveGridBg";
import { CustomCursor } from "@/components/core/CustomCursor";
import { Navbar } from "@/components/layout/Navbar";
import { SelectionDrawer } from "@/components/layout/SelectionDrawer";
import { PieceInspectionModal } from "@/components/layout/PieceInspectionModal";
import { HeroToDetailsStage } from "@/components/sections/HeroToDetailsStage";
import { CollectionsSection } from "@/components/sections/CollectionsSection";
import { CraftSection } from "@/components/sections/CraftSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { Footer } from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <SelectionProvider>
        <div className="relative min-h-screen bg-[#050505] text-[#f4f6fa]">
          {/* Fixed Interactive Square Lattice & Subtle Atmospheric Grain */}
          <InteractiveGridBg />

          {/* Desktop Precision Reticle Cursor */}
          <CustomCursor />

          {/* Fixed Architectural Navigation (with persistent global audio control) */}
          <Navbar />

          {/* Main Editorial Campaign Flow */}
          <main id="main" className="relative z-10">
            {/* Shared Continuous 3D Necklace Stage spanning Hero -> Details Matter */}
            <HeroToDetailsStage />
            <CollectionsSection />
            <CraftSection />
            <FaqSection />
          </main>

          {/* Architectural Grid Footer */}
          <Footer />

          {/* Interactive Overlays */}
          <SelectionDrawer />
          <PieceInspectionModal />
        </div>
      </SelectionProvider>
    </SmoothScrollProvider>
  );
}
