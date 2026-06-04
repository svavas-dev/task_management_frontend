// @/pages/User/MyProjects/emptyState.tsx

import React from "react";
import { motion } from "framer-motion";
import { LayoutGrid, Plus, LogIn } from "lucide-react";
import { colors } from "@/pages/User/MyProjects/constants/colours";

interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
  onCreateClick: () => void;
  onJoinClick: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  hasFilters,
  onClearFilters,
  onCreateClick,
  onJoinClick,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-20 rounded-xl"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div
        className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <LayoutGrid
          className="w-8 h-8"
          style={{ color: colors.textTertiary }}
        />
      </div>

      <h3
        className="text-lg font-medium mb-2"
        style={{ color: colors.textPrimary }}
      >
        No projects found
      </h3>

      <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
        {hasFilters
          ? "Try adjusting your filters"
          : "Create or join a project to get started"}
      </p>

      {hasFilters ? (
        <button
          onClick={onClearFilters}
          className="px-4 py-2 text-sm rounded-lg text-white"
          style={{ background: colors.gradientPrimary }}
        >
          Clear filters
        </button>
      ) : (
        <div className="flex gap-3 justify-center">
          <button
            onClick={onCreateClick}
            className="px-4 py-2 text-sm rounded-lg text-white flex items-center gap-2"
            style={{ background: colors.gradientPrimary }}
          >
            <Plus className="w-4 h-4" /> Create Project
          </button>
          <button
            onClick={onJoinClick}
            className="px-4 py-2 text-sm rounded-lg flex items-center gap-2"
            style={{
              backgroundColor: "transparent",
              border: `1px solid ${colors.primary}`,
              color: colors.primary,
            }}
          >
            <LogIn className="w-4 h-4" /> Join Project
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default EmptyState;
