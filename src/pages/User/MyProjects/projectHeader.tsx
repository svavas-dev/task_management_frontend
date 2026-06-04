// @/pages/User/MyProjects/projectHeader.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  Search,
  Plus,
  LogIn,
  X,
  Target,
  Clock,
  Users as UsersIcon,
} from "lucide-react";
import { colors } from "@/pages/User/MyProjects/constants/colours";

interface ProjectHeaderProps {
  totalProjects: number;
  activeCount: number;
  categoriesCount: number;
  totalMembers: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string;
  setStatusFilter: (filter: string) => void;
  categoryFilter: string;
  setCategoryFilter: (filter: string) => void;
  categories: string[];
  onClearFilters: () => void;
  onJoinClick: () => void;
  onCreateClick: () => void;
  showClearButton: boolean;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  totalProjects,
  activeCount,
  categoriesCount,
  totalMembers,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  categoryFilter,
  setCategoryFilter,
  categories,
  onClearFilters,
  onJoinClick,
  onCreateClick,
  showClearButton,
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

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mt-6">
        {[
          {
            icon: LayoutGrid,
            label: "Total Projects",
            value: totalProjects,
            color: colors.primary,
            delay: 0.1,
          },
          {
            icon: Target,
            label: "Active",
            value: activeCount,
            color: colors.success,
            delay: 0.15,
          },
          {
            icon: Clock,
            label: "Categories",
            value: categoriesCount,
            color: colors.warning,
            delay: 0.2,
          },
          {
            icon: UsersIcon,
            label: "Team Members",
            value: totalMembers,
            color: colors.primary,
            delay: 0.25,
          },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: stat.delay }}
            className="p-4 rounded-xl"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: `${stat.color}10` }}
              >
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-xs" style={{ color: colors.textTertiary }}>
                  {stat.label}
                </p>
                <p
                  className="text-xl font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  {stat.value}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-3 mt-4">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
            style={{ color: colors.textTertiary }}
          />
          <input
            type="text"
            placeholder="Search projects by name or team..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
            }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 text-sm rounded-lg"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
          }}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="planning">Planning</option>
          <option value="completed">Completed</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 text-sm rounded-lg"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
          }}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {showClearButton && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={onClearFilters}
            className="px-3 py-2 rounded-lg text-sm flex items-center gap-1"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textSecondary,
            }}
          >
            <X className="w-4 h-4" /> Clear
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

export default ProjectHeader;
