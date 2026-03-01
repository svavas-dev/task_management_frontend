// @/pages/User/Dashboard/JoinProjectModal/searchSection.tsx

import React from "react";
import { motion } from "framer-motion";
import { Search, X, Folder, Eye, Users, ChevronRight, Loader2 } from "lucide-react";
import { colors, SearchResult } from "@/pages/User/Dashboard/JoinProjectModal/types";
import EmptyState from "@/pages/User/Dashboard/JoinProjectModal/emptyState";

interface SearchSectionProps {
  searchQuery: string;
  onSearch: (query: string) => void;
  onClear: () => void;
  isSearching: boolean;
  searchResults: SearchResult[];
  onViewProject: (projectId: string) => void;
  onJoinProject: (projectId: string) => void;
  isJoining: boolean;
}

const SearchSection: React.FC<SearchSectionProps> = ({
  searchQuery,
  onSearch,
  onClear,
  isSearching,
  searchResults,
  onViewProject,
  onJoinProject,
  isJoining,
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Search Input */}
      <div style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            right: "auto",
            left: "1rem",
            display: "flex",
            alignItems: "center",
            pointerEvents: "none",
            color: colors.textTertiary,
          }}
        >
          <Search style={{ width: "1rem", height: "1rem" }} />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "0.75rem 1rem 0.75rem 2.5rem",
            borderRadius: "0.75rem",
            fontSize: "0.875rem",
            transition: "all 150ms",
            backgroundColor: colors.background,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
            outline: "none",
          }}
          placeholder="Search by project name or team..."
          autoFocus
        />
        {searchQuery && (
          <button
            onClick={onClear}
            style={{
              position: "absolute",
              inset: 0,
              left: "auto",
              right: "1rem",
              display: "flex",
              alignItems: "center",
              color: colors.textTertiary,
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            <X style={{ width: "1rem", height: "1rem" }} />
          </button>
        )}
      </div>

      {/* Results Section */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          maxHeight: "24rem",
          overflowY: "auto",
          paddingRight: "0.25rem",
        }}
      >
        {isSearching && (
          <EmptyState type="searching" />
        )}

        {!isSearching && searchResults.length === 0 && searchQuery && (
          <EmptyState type="no-results" searchQuery={searchQuery} />
        )}

        {!isSearching && !searchQuery && (
          <EmptyState type="no-query" />
        )}

        {searchResults.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -2 }}
            style={{
              padding: "1rem",
              borderRadius: "0.75rem",
              cursor: "pointer",
              transition: "all 150ms",
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
            onClick={() => onViewProject(project.id)}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.75rem",
                }}
              >
                <div
                  style={{
                    width: "3rem",
                    height: "3rem",
                    borderRadius: "0.75rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 12px rgba(139, 105, 73, 0.2)",
                    background: colors.gradientPrimary,
                  }}
                >
                  <Folder
                    style={{
                      width: "1.5rem",
                      height: "1.5rem",
                      color: "white",
                    }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      marginBottom: "0.25rem",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "1rem",
                        fontWeight: 600,
                        color: colors.textPrimary,
                        margin: 0,
                      }}
                    >
                      {project.projectTitle}
                    </h4>
                    <span
                      style={{
                        padding: "0.125rem 0.5rem",
                        borderRadius: "9999px",
                        fontSize: "0.625rem",
                        fontWeight: 500,
                        backgroundColor: `${colors.primary}12`,
                        color: colors.primary,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      {project.projectCategory || "Project"}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.375rem",
                      }}
                    >
                      <Users
                        style={{
                          width: "0.875rem",
                          height: "0.875rem",
                          color: colors.textTertiary,
                        }}
                      />
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: colors.textSecondary,
                        }}
                      >
                        {project.Teamname}
                      </span>
                    </div>
                    {project.memberCount && (
                      <>
                        <span
                          style={{
                            width: "0.25rem",
                            height: "0.25rem",
                            borderRadius: "50%",
                            backgroundColor: colors.divider,
                          }}
                        />
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.375rem",
                          }}
                        >
                          <Users
                            style={{
                              width: "0.875rem",
                              height: "0.875rem",
                              color: colors.textTertiary,
                            }}
                          />
                          <span
                            style={{
                              fontSize: "0.75rem",
                              color: colors.textSecondary,
                            }}
                          >
                            {project.memberCount} members
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewProject(project.id);
                  }}
                  style={{
                    padding: "0.5rem",
                    borderRadius: "0.5rem",
                    transition: "all 150ms",
                    backgroundColor: `${colors.primary}08`,
                    color: colors.primary,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <Eye style={{ width: "1rem", height: "1rem" }} />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05, y: -1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onJoinProject(project.id);
                  }}
                  disabled={isJoining}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    background: colors.gradientPrimary,
                    color: "white",
                    boxShadow: `0 4px 12px ${colors.primary}30`,
                    opacity: isJoining ? 0.6 : 1,
                    border: "none",
                    cursor: isJoining ? "not-allowed" : "pointer",
                  }}
                >
                  {isJoining ? (
                    <Loader2
                      style={{
                        width: "0.875rem",
                        height: "0.875rem",
                        animation: "spin 1s linear infinite",
                      }}
                    />
                  ) : null}
                  <span>Join</span>
                  <ChevronRight
                    style={{
                      width: "0.875rem",
                      height: "0.875rem",
                    }}
                  />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SearchSection;