import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Loader2,
  ChevronLeft,
  Calendar,
  Tag,
  Users,
  Eye,
  FileText,
  Search,
  Folder,
  ChevronRight,
  CheckCircle,
} from "lucide-react";
import ReactDOM from "react-dom";
import {
  searchProjects,
  getProjectById,
  sendProjectRequest,
} from "@/services/pis.service";
import { JoinProjectModalProps, SearchResult, ProjectDetails } from "../types";

// Your elegant cream/beige color palette (updated to match createProjectModal)
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  successLight: "rgb(155, 177, 135)",
  successDark: "rgb(115, 137, 95)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  activeHighlight: "rgba(139, 105, 73, 0.15)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning:
    "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger:
    "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
};

const JoinProjectModal: React.FC<JoinProjectModalProps> = ({
  isOpen,
  onClose,
  isJoining,
  setIsJoining,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectDetails | null>(
    null,
  );
  const [isLoadingProject, setIsLoadingProject] = useState(false);

  // Add ref for modal content
  const modalContentRef = useRef<HTMLDivElement>(null);

  const handleSearchProjects = async (query: string) => {
    setSearchQuery(query);
    setSelectedProject(null);

    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setIsSearching(true);
      const res = await searchProjects(query);
      setSearchResults(res.data?.projects || []);
    } catch (err) {
      console.error("Search failed", err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleViewProject = async (projectId: string) => {
    try {
      setIsLoadingProject(true);
      const res = await getProjectById(projectId);
      const projectData = res.data.data;

      const projectDetails: ProjectDetails = {
        id: projectData.id || projectId,
        projectTitle:
          projectData.projectTitle || projectData.Teamname || "Unnamed Project",
        Teamname: projectData.Teamname || "No Team Name",
        projectCategory: projectData.projectCategory || "Uncategorized",
        createdAt: projectData.createdAt
          ? new Date(projectData.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "Unknown",
        description: projectData.description || "No description available.",
        members: projectData.members || [],
        technologies: projectData.technologies || [],
      };

      setSelectedProject(projectDetails);
    } catch (err) {
      console.error("Failed to load project details", err);
    } finally {
      setIsLoadingProject(false);
    }
  };

  const handleJoinProject = async (projectId: string) => {
    try {
      setIsJoining(true);
      await sendProjectRequest({ projectId });

      // Show success and close
      setTimeout(() => {
        onClose();
        setSearchQuery("");
        setSearchResults([]);
        setSelectedProject(null);
        setIsJoining(false);
      }, 1000);
    } catch (err) {
      console.error(err);
      setIsJoining(false);
    }
  };

  // Handle click on overlay (outside modal)
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only close if clicking the overlay itself, not if clicking inside the modal content
    if (
      modalContentRef.current &&
      !modalContentRef.current.contains(e.target as Node)
    ) {
      onClose();
      setSelectedProject(null);
      setSearchQuery("");
      setSearchResults([]);
    }
  };

  React.useEffect(() => {
    if (!isOpen) {
      setSelectedProject(null);
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Use createPortal to render directly in document.body
  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleOverlayClick} // Add click handler to overlay
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            backgroundColor: "rgba(0, 0, 0, 0.5)", // Match createProjectModal background
            backdropFilter: "blur(4px)", // Match createProjectModal blur
          }}
        >
          <motion.div
            ref={modalContentRef} // Add ref to modal content
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()} // Stop propagation to prevent clicks inside from closing
            style={{
              position: "relative",
              borderRadius: "1rem",
              overflow: "hidden",
              transition: "all 300ms",
              maxWidth: selectedProject ? "48rem" : "42rem",
              width: "100%",
              backgroundColor: colors.surface,
              backgroundImage: `linear-gradient(to bottom right, ${colors.surface}, ${colors.background})`, // Match createProjectModal gradient
              border: `1px solid ${colors.border}`,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)", // Match createProjectModal shadow
              zIndex: 10000,
            }}
          >
            {/* Top Accent Bar */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "4px",
                background: colors.gradientPrimary,
                opacity: 0.8,
                zIndex: 10001,
              }}
            />

            {/* Header */}
            <div
              style={{
                padding: "1.5rem 1.5rem 0",
                position: "relative",
                zIndex: 10001,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  {selectedProject && (
                    <motion.button
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.1, x: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSelectedProject(null)}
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
                      <ChevronLeft
                        style={{ width: "1.25rem", height: "1.25rem" }}
                      />
                    </motion.button>
                  )}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <div
                      style={{
                        width: "2.5rem",
                        height: "2.5rem",
                        borderRadius: "0.75rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 4px 12px rgba(139, 105, 73, 0.2)",
                        background: colors.gradientPrimary,
                      }}
                    >
                      {selectedProject ? (
                        <FileText
                          style={{
                            width: "1.25rem",
                            height: "1.25rem",
                            color: "white",
                          }}
                        />
                      ) : (
                        <Search
                          style={{
                            width: "1.25rem",
                            height: "1.25rem",
                            color: "white",
                          }}
                        />
                      )}
                    </div>
                    <div>
                      <h3
                        style={{
                          fontSize: "1.25rem",
                          fontWeight: 700,
                          letterSpacing: "-0.02em",
                          color: colors.textPrimary,
                          margin: 0,
                        }}
                      >
                        {selectedProject ? "Project Preview" : "Join a Project"}
                      </h3>
                      <p
                        style={{
                          fontSize: "0.75rem",
                          marginTop: "0.125rem",
                          color: colors.textTertiary,
                        }}
                      >
                        {selectedProject
                          ? "Review project details before joining"
                          : "Search and request to join existing projects"}
                      </p>
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  style={{
                    padding: "0.5rem",
                    borderRadius: "0.5rem",
                    transition: "all 150ms",
                    backgroundColor: "transparent",
                    color: colors.textSecondary,
                    border: "none",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = colors.highlight)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <X style={{ width: "1.25rem", height: "1.25rem" }} />
                </motion.button>
              </div>
            </div>

            {/* Content */}
            <div
              style={{ padding: "1.5rem", position: "relative", zIndex: 10001 }}
            >
              {!selectedProject ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1.25rem",
                  }}
                >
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
                      onChange={(e) => handleSearchProjects(e.target.value)}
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
                        onClick={() => handleSearchProjects("")}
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

                  {/* Results Section - Keep the same but ensure background colors match */}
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
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "3rem 0",
                        }}
                      >
                        <div style={{ position: "relative" }}>
                          <Loader2
                            style={{
                              width: "2.5rem",
                              height: "2.5rem",
                              animation: "spin 1s linear infinite",
                              color: colors.primary,
                            }}
                          />
                        </div>
                        <p
                          style={{
                            fontSize: "0.875rem",
                            marginTop: "1rem",
                            color: colors.textSecondary,
                          }}
                        >
                          Searching projects...
                        </p>
                      </div>
                    )}

                    {!isSearching &&
                      searchResults.length === 0 &&
                      searchQuery && (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "3rem 0",
                          }}
                        >
                          <div
                            style={{
                              width: "4rem",
                              height: "4rem",
                              borderRadius: "1rem",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              marginBottom: "1rem",
                              backgroundColor: `${colors.primary}08`,
                            }}
                          >
                            <Folder
                              style={{
                                width: "2rem",
                                height: "2rem",
                                color: colors.textTertiary,
                              }}
                            />
                          </div>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 500,
                              color: colors.textPrimary,
                            }}
                          >
                            No projects found
                          </p>
                          <p
                            style={{
                              fontSize: "0.75rem",
                              marginTop: "0.25rem",
                              color: colors.textTertiary,
                            }}
                          >
                            Try a different search term
                          </p>
                        </div>
                      )}

                    {!isSearching && !searchQuery && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "3rem 0",
                        }}
                      >
                        <div
                          style={{
                            width: "4rem",
                            height: "4rem",
                            borderRadius: "1rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: "1rem",
                            backgroundColor: `${colors.primary}08`,
                          }}
                        >
                          <Search
                            style={{
                              width: "2rem",
                              height: "2rem",
                              color: colors.textTertiary,
                            }}
                          />
                        </div>
                        <p
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: 500,
                            color: colors.textPrimary,
                          }}
                        >
                          Start typing to search
                        </p>
                        <p
                          style={{
                            fontSize: "0.75rem",
                            marginTop: "0.25rem",
                            color: colors.textTertiary,
                          }}
                        >
                          Search by project name or team name
                        </p>
                      </div>
                    )}

                    {/* Keep the search results mapping exactly as before */}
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
                        onClick={() => handleViewProject(project.id)}
                      >
                        {/* Keep the search result content exactly as before */}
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
                                handleViewProject(project.id);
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
                                handleJoinProject(project.id);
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
              ) : (
                /* Project Details View - Keep existing JSX but update background colors */
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1.25rem",
                  }}
                >
                  {isLoadingProject ? (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "4rem 0",
                      }}
                    >
                      <div style={{ position: "relative" }}>
                        <Loader2
                          style={{
                            width: "3rem",
                            height: "3rem",
                            animation: "spin 1s linear infinite",
                            color: colors.primary,
                          }}
                        />
                      </div>
                      <p
                        style={{
                          fontSize: "0.875rem",
                          marginTop: "1rem",
                          color: colors.textSecondary,
                        }}
                      >
                        Loading project details...
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Keep all the project details JSX exactly as before */}
                      {/* Project Header Card */}
                      <div
                        style={{
                          position: "relative",
                          borderRadius: "0.75rem",
                          padding: "1.25rem",
                          overflow: "hidden",
                          background: `linear-gradient(135deg, ${colors.surface}, ${colors.cardBg})`,
                          border: `1px solid ${colors.border}`,
                        }}
                      >
                        {/* Decorative Pattern */}
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            opacity: 0.1,
                            backgroundImage: `radial-gradient(${colors.primary}20 1px, transparent 1px)`,
                            backgroundSize: "20px 20px",
                          }}
                        />

                        <div style={{ position: "relative" }}>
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
                                gap: "1rem",
                              }}
                            >
                              <div
                                style={{
                                  width: "4rem",
                                  height: "4rem",
                                  borderRadius: "0.75rem",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  boxShadow: `0 8px 16px ${colors.primary}30`,
                                  background: colors.gradientPrimary,
                                }}
                              >
                                <Folder
                                  style={{
                                    width: "2rem",
                                    height: "2rem",
                                    color: "white",
                                  }}
                                />
                              </div>

                              <div>
                                <h2
                                  style={{
                                    fontSize: "1.5rem",
                                    fontWeight: 700,
                                    marginBottom: "0.5rem",
                                    color: colors.textPrimary,
                                  }}
                                >
                                  {selectedProject.projectTitle}
                                </h2>

                                <div
                                  style={{
                                    display: "flex",
                                    flexWrap: "wrap",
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
                                        width: "1rem",
                                        height: "1rem",
                                        color: colors.primary,
                                      }}
                                    />
                                    <span
                                      style={{
                                        fontSize: "0.875rem",
                                        color: colors.textSecondary,
                                      }}
                                    >
                                      {selectedProject.Teamname}
                                    </span>
                                  </div>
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
                                    <Calendar
                                      style={{
                                        width: "1rem",
                                        height: "1rem",
                                        color: colors.primary,
                                      }}
                                    />
                                    <span
                                      style={{
                                        fontSize: "0.875rem",
                                        color: colors.textSecondary,
                                      }}
                                    >
                                      {selectedProject.createdAt}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <span
                              style={{
                                padding: "0.375rem 0.75rem",
                                borderRadius: "9999px",
                                fontSize: "0.75rem",
                                fontWeight: 600,
                                backgroundColor: `${colors.primary}12`,
                                color: colors.primary,
                                border: `1px solid ${colors.border}`,
                              }}
                            >
                              {selectedProject.projectCategory}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <div
                        style={{
                          padding: "1.25rem",
                          borderRadius: "0.75rem",
                          backgroundColor: colors.cardBg,
                          border: `1px solid ${colors.border}`,
                        }}
                      >
                        <h4
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: 600,
                            marginBottom: "0.75rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.375rem",
                            color: colors.textPrimary,
                          }}
                        >
                          <FileText
                            style={{
                              width: "1rem",
                              height: "1rem",
                              color: colors.primary,
                            }}
                          />
                          About the Project
                        </h4>
                        <p
                          style={{
                            fontSize: "0.875rem",
                            lineHeight: "1.5",
                            margin: 0,
                            color: colors.textSecondary,
                          }}
                        >
                          {selectedProject.description}
                        </p>
                      </div>

                      {/* Technologies & Members Grid */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "1rem",
                        }}
                      >
                        {selectedProject.technologies &&
                          selectedProject.technologies.length > 0 && (
                            <div
                              style={{
                                padding: "1.25rem",
                                borderRadius: "0.75rem",
                                backgroundColor: colors.cardBg,
                                border: `1px solid ${colors.border}`,
                              }}
                            >
                              <h4
                                style={{
                                  fontSize: "0.875rem",
                                  fontWeight: 600,
                                  marginBottom: "0.75rem",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.375rem",
                                  color: colors.textPrimary,
                                }}
                              >
                                <Tag
                                  style={{
                                    width: "1rem",
                                    height: "1rem",
                                    color: colors.primary,
                                  }}
                                />
                                Technologies
                              </h4>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "0.5rem",
                                }}
                              >
                                {selectedProject.technologies.map(
                                  (tech, index) => (
                                    <span
                                      key={index}
                                      style={{
                                        padding: "0.375rem 0.75rem",
                                        borderRadius: "0.5rem",
                                        fontSize: "0.75rem",
                                        fontWeight: 500,
                                        backgroundColor: `${colors.primary}08`,
                                        color: colors.primary,
                                        border: `1px solid ${colors.border}`,
                                      }}
                                    >
                                      {tech}
                                    </span>
                                  ),
                                )}
                              </div>
                            </div>
                          )}

                        {selectedProject.members &&
                          selectedProject.members.length > 0 && (
                            <div
                              style={{
                                padding: "1.25rem",
                                borderRadius: "0.75rem",
                                backgroundColor: colors.cardBg,
                                border: `1px solid ${colors.border}`,
                              }}
                            >
                              <h4
                                style={{
                                  fontSize: "0.875rem",
                                  fontWeight: 600,
                                  marginBottom: "0.75rem",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.375rem",
                                  color: colors.textPrimary,
                                }}
                              >
                                <Users
                                  style={{
                                    width: "1rem",
                                    height: "1rem",
                                    color: colors.primary,
                                  }}
                                />
                                Team Members ({selectedProject.members.length})
                              </h4>
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "0.5rem",
                                }}
                              >
                                {selectedProject.members
                                  .slice(0, 3)
                                  .map((member, index) => (
                                    <div
                                      key={index}
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.75rem",
                                        padding: "0.5rem",
                                        borderRadius: "0.5rem",
                                        backgroundColor: colors.surface,
                                      }}
                                    >
                                      <div
                                        style={{
                                          width: "2rem",
                                          height: "2rem",
                                          borderRadius: "0.5rem",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          fontSize: "0.75rem",
                                          fontWeight: 700,
                                          background: colors.gradientSecondary,
                                          color: "white",
                                        }}
                                      >
                                        {member.name?.charAt(0) || "U"}
                                      </div>
                                      <div>
                                        <p
                                          style={{
                                            fontSize: "0.875rem",
                                            fontWeight: 500,
                                            margin: 0,
                                            color: colors.textPrimary,
                                          }}
                                        >
                                          {member.name}
                                        </p>
                                        <p
                                          style={{
                                            fontSize: "0.75rem",
                                            margin: 0,
                                            color: colors.textTertiary,
                                          }}
                                        >
                                          {member.role || "Member"}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                {selectedProject.members.length > 3 && (
                                  <p
                                    style={{
                                      fontSize: "0.75rem",
                                      textAlign: "center",
                                      marginTop: "0.5rem",
                                      color: colors.textTertiary,
                                    }}
                                  >
                                    +{selectedProject.members.length - 3} more
                                    members
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                      </div>

                      {/* Action Buttons */}
                      <div
                        style={{
                          display: "flex",
                          gap: "0.75rem",
                          paddingTop: "0.5rem",
                        }}
                      >
                        <motion.button
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedProject(null)}
                          style={{
                            flex: 1,
                            padding: "0.75rem 1rem",
                            borderRadius: "0.75rem",
                            fontSize: "0.875rem",
                            fontWeight: 500,
                            transition: "all 150ms",
                            backgroundColor: colors.highlight,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary,
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              colors.activeHighlight)
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              colors.highlight)
                          }
                        >
                          Back to Search
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleJoinProject(selectedProject.id)}
                          disabled={isJoining}
                          style={{
                            flex: 1,
                            padding: "0.75rem 1rem",
                            borderRadius: "0.75rem",
                            fontSize: "0.875rem",
                            fontWeight: 500,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.5rem",
                            background: colors.gradientPrimary,
                            color: "white",
                            boxShadow: `0 8px 16px ${colors.primary}30`,
                            opacity: isJoining ? 0.8 : 1,
                            border: "none",
                            cursor: isJoining ? "not-allowed" : "pointer",
                          }}
                        >
                          {isJoining ? (
                            <>
                              <Loader2
                                style={{
                                  width: "1rem",
                                  height: "1rem",
                                  animation: "spin 1s linear infinite",
                                }}
                              />
                              Sending Request...
                            </>
                          ) : (
                            <>
                              <CheckCircle
                                style={{ width: "1rem", height: "1rem" }}
                              />
                              Send Join Request
                              <ChevronRight
                                style={{
                                  width: "1rem",
                                  height: "1rem",
                                  marginLeft: "auto",
                                }}
                              />
                            </>
                          )}
                        </motion.button>
                      </div>

                      {/* Success Message */}
                      {isJoining && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          style={{
                            marginTop: "0.75rem",
                            padding: "0.75rem",
                            borderRadius: "0.5rem",
                            textAlign: "center",
                            fontSize: "0.875rem",
                            backgroundColor: `${colors.success}12`,
                            color: colors.success,
                            border: `1px solid ${colors.success}30`,
                          }}
                        >
                          Request sent! Closing...
                        </motion.div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

// Add this CSS to your global styles or create a style tag
const style = document.createElement("style");
style.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

export default JoinProjectModal;
