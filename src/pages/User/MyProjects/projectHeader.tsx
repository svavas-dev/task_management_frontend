// @/pages/User/MyProjects/projectHeader.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  Search,
  Plus,
  LogIn,
  X,
} from "lucide-react";
import { colors } from "@/pages/User/MyProjects/constants/colours";

interface ProjectHeaderProps {
  onJoinClick: () => void;
  onCreateClick: () => void;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  onJoinClick,
  onCreateClick,
}) => {
  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="mb-8"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div
            className="p-3 rounded-xl"
            style={{
              background: colors.gradientLight,
              border: `1px solid ${colors.border}`,
            }}
          >
            <LayoutGrid className="w-6 h-6" style={{ color: colors.primary }} />
          </div>
          <div>
            <h1
              className="text-2xl font-bold"
              style={{ color: colors.textPrimary }}
            >
              My Projects
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
              Manage and track all your projects
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onJoinClick}
            className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
            style={{
              backgroundColor: "transparent",
              border: `1px solid ${colors.primary}`,
              color: colors.primary,
            }}
          >
            <LogIn className="w-4 h-4" /> Join Project
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onCreateClick}
            className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 text-white"
            style={{
              background: colors.gradientPrimary,
              boxShadow: `0 4px 12px ${colors.primary}30`,
            }}
          >
            <Plus className="w-4 h-4" /> New Project
          </motion.button>
        </div>
      </div>




    </motion.div>
  );
};

export default ProjectHeader;
