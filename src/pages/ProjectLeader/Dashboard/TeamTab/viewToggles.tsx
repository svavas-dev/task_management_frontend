// @/pages/ProjectLeader/Dashboard/TeamTab/viewToggles.tsx

import React from "react";
import { LayoutGrid, List, Network } from "lucide-react";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  DisplayMode,
  ListSubMode,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";

interface ViewToggleProps {
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({
  displayMode,
  setDisplayMode,
}) => (
  <div
    className="flex items-center gap-2 p-1 rounded-lg"
    style={{ backgroundColor: colors.highlight }}
  >
    <button
      onClick={() => setDisplayMode("list")}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
      style={{
        backgroundColor:
          displayMode === "list" ? colors.surface : "transparent",
        color: displayMode === "list" ? colors.primary : colors.textSecondary,
        boxShadow:
          displayMode === "list" ? "0 2px 4px rgba(0,0,0,0.05)" : "none",
      }}
    >
      <List size={16} />
      <span className="hidden sm:inline">Team View</span>
    </button>
    <button
      onClick={() => setDisplayMode("tree")}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
      style={{
        backgroundColor:
          displayMode === "tree" ? colors.surface : "transparent",
        color: displayMode === "tree" ? colors.primary : colors.textSecondary,
        boxShadow:
          displayMode === "tree" ? "0 2px 4px rgba(0,0,0,0.05)" : "none",
      }}
    >
      <Network size={16} />
      <span className="hidden sm:inline">Organization View</span>
    </button>
  </div>
);

interface ListSubModeToggleProps {
  listSubMode: ListSubMode;
  setListSubMode: (mode: ListSubMode) => void;
}

export const ListSubModeToggle: React.FC<ListSubModeToggleProps> = ({
  listSubMode,
  setListSubMode,
}) => (
  <div
    className="flex rounded-lg border"
    style={{ borderColor: colors.border }}
  >
    <button
      onClick={() => setListSubMode("grid")}
      className="p-2"
      style={{
        backgroundColor:
          listSubMode === "grid" ? colors.highlight : "transparent",
        borderTopLeftRadius: "0.5rem",
        borderBottomLeftRadius: "0.5rem",
      }}
      title="Grid View"
    >
      <LayoutGrid className="w-4 h-4" style={{ color: colors.textSecondary }} />
    </button>
    <button
      onClick={() => setListSubMode("table")}
      className="p-2"
      style={{
        backgroundColor:
          listSubMode === "table" ? colors.highlight : "transparent",
        borderTopRightRadius: "0.5rem",
        borderBottomRightRadius: "0.5rem",
        borderLeft: `1px solid ${colors.border}`,
      }}
      title="Table View"
    >
      <List className="w-4 h-4" style={{ color: colors.textSecondary }} />
    </button>
  </div>
);
