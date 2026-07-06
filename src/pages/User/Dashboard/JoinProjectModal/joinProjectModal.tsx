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
  Target,
  Compass,
  HelpCircle,
} from "lucide-react";
import ReactDOM from "react-dom";
import {
  searchProjects,
  getProjectById,
  sendProjectRequest,
} from "@/services/pis.service";
import { JoinProjectModalProps, SearchResult, ProjectDetails } from "./types";

// Charter-aligned forest green / warm brown color palette
const colors = {
  primary: "#2D6A4F",
  primaryLight: "#3D8B63",
  primaryDark: "#1B4332",
  secondary: "#8B7E74",
  tertiary: "#BFB09C",
  background: "#FAF9F6",
  surface: "#FFFFFF",
  cardBg: "#FFFFFF",
  textPrimary: "#1E2922",
  textSecondary: "#4A5D53",
  textTertiary: "#8C8375",
  textLight: "#C4BEB3",
  accentWarm: "#BFB09C",
  accentCool: "#6B7280",
  success: "#10B981",
  successLight: "#34D399",
  successDark: "#059669",
  warning: "#F59E0B",
  danger: "#EF4444",
  border: "rgba(45, 106, 79, 0.15)",
  divider: "rgba(45, 106, 79, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(45, 106, 79, 0.04)",
  activeHighlight: "rgba(45, 106, 79, 0.15)",
  gradientPrimary:
    "linear-gradient(135deg, #1B4332 0%, #2D6A4F 100%)",
  gradientSecondary:
    "linear-gradient(135deg, #2D6A4F 0%, #3D8B63 100%)",
  gradientLight:
    "linear-gradient(to right, rgba(45, 106, 79, 0.03), rgba(61, 139, 99, 0.03))",
  gradientSuccess:
    "linear-gradient(135deg, #10B981 0%, #059669 100%)",
  gradientWarning:
    "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
  gradientDanger:
    "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
};

const formatProjectPhase = (phase?: string) => {
  if (!phase) return "";
  switch (phase.toLowerCase()) {
    case "ideation": return "Problem Identification & Validation";
    case "initiation": return "Ideation & Concept Validation";
    case "planning": return "Proof of Concept (PoC)";
    case "early_execution":
    case "execution_phase1":
    case "execution1": return "Prototype";
    case "active_development":
    case "execution_phase2":
    case "execution2": return "Pilot";
    case "monitoring_control":
    case "control_monitoring":
    case "monitoring": return "Deployment";
    default: return phase.charAt(0).toUpperCase() + phase.slice(1).toLowerCase().replace(/_/g, ' ');
  }
};

const formatProjectType = (type?: string) => {
  if (!type) return "";
  switch (type.toUpperCase()) {
    case "PRODUCT": return "Product Development";
    case "SERVICE": return "Service Delivery";
    case "RESEARCH_INNOVATION": return "Research & Innovation";
    default: return type;
  }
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
    setIsLoadingProject(true);

    const searchProj = searchResults.find((p: any) => p.id === projectId) as any;
    
    let formattedDate = "Unknown";
    if (searchProj?.createdAt) {
      try {
        formattedDate = new Date(searchProj.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      } catch (e) {
        formattedDate = String(searchProj.createdAt);
      }
    }

    const fallbackDetails: ProjectDetails = searchProj
      ? {
          id: searchProj.id,
          projectTitle: searchProj.projectTitle || searchProj.Teamname || "Unnamed Project",
          Teamname: searchProj.Teamname || "No Team Name",
          projectCategory: searchProj.projectCategory || "Uncategorized",
          createdAt: formattedDate,
          description: searchProj.description || searchProj.aim || "No description available.",
          members: searchProj.members || [],
          technologies: searchProj.technologies || [],
          projectType: searchProj.projectType || "",
          projectPhase: searchProj.projectPhase || "",
          aim: searchProj.aim || searchProj.projectAim || "",
          mission: searchProj.mission || "",
          vision: searchProj.vision || "",
          problemIdentified: searchProj.problemIdentified || "",
        }
      : {
          id: projectId,
          projectTitle: "Loading Project...",
          Teamname: "No Team Name",
          projectCategory: "Uncategorized",
          createdAt: "Unknown",
          description: "No description available.",
          members: [],
          technologies: [],
          projectType: "",
          projectPhase: "",
          aim: "",
          mission: "",
          vision: "",
          problemIdentified: "",
        };

    // Set fallback details immediately to transition UI or have it ready
    setSelectedProject(fallbackDetails);

    try {
      const res = await getProjectById(projectId);
      const projectData = res?.data?.data || res?.data;

      if (projectData) {
        const projectDetails: ProjectDetails = {
          id: projectData.id || projectData._id || projectId,
          projectTitle:
            projectData.projectTitle || projectData.title || projectData.projectName || projectData.Teamname || "Unnamed Project",
          Teamname: projectData.Teamname || projectData.teamName || "No Team Name",
          projectCategory: projectData.projectCategory || projectData.category || "Uncategorized",
          createdAt: projectData.createdAt
            ? new Date(projectData.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : formattedDate,
          description: projectData.description || projectData.aim || projectData.projectAim || "No description available.",
          members: projectData.members || [],
          technologies: projectData.technologies || [],
          projectType: projectData.projectType || searchProj?.projectType || "",
          projectPhase: projectData.projectPhase || searchProj?.projectPhase || "",
          aim: projectData.aim || projectData.projectAim || searchProj?.aim || searchProj?.projectAim || "",
          mission: projectData.mission || searchProj?.mission || "",
          vision: projectData.vision || searchProj?.vision || "",
          problemIdentified: projectData.problemIdentified || searchProj?.problemIdentified || "",
        };

        setSelectedProject(projectDetails);
      }
    } catch (err) {
      console.warn("Failed to load full project details via API, using search result details:", err);
      // Fallback is already set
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
              maxWidth: selectedProject ? "56rem" : "42rem",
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
                /* Project Details View - Redesigned premium split layout */
                <div className="w-full">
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
                      <Loader2
                        style={{
                          width: "3rem",
                          height: "3rem",
                          animation: "spin 1s linear infinite",
                          color: colors.primary,
                        }}
                      />
                      <p
                        style={{
                          fontSize: "0.875rem",
                          marginTop: "1.25rem",
                          fontWeight: 500,
                          color: colors.textSecondary,
                        }}
                      >
                        Loading project details...
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      
                      {/* Column 1: Project Identity & Tech Profile (lg:col-span-7) */}
                      <div className="lg:col-span-7 space-y-5">
                        
                        {/* Project Identity Card */}
                        <div
                          className="relative rounded-2xl p-5 overflow-hidden transition-all duration-300"
                          style={{
                            background: `linear-gradient(135deg, ${colors.surface}, ${colors.cardBg})`,
                            border: `1px solid ${colors.border}`,
                            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.02)',
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              opacity: 0.05,
                              backgroundImage: `radial-gradient(${colors.primary} 1px, transparent 1px)`,
                              backgroundSize: "16px 16px",
                            }}
                          />

                          <div className="relative flex items-start gap-4">
                            <div
                              style={{
                                width: "3.5rem",
                                height: "3.5rem",
                                borderRadius: "0.75rem",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: `0 8px 16px rgba(139, 105, 73, 0.15)`,
                                background: colors.gradientPrimary,
                              }}
                              className="flex-shrink-0"
                            >
                              <Folder style={{ width: "1.75rem", height: "1.75rem", color: "white" }} />
                            </div>

                            <div className="flex-1 min-w-0">
                              <h4
                                style={{
                                  fontSize: "1.25rem",
                                  fontWeight: 700,
                                  color: colors.textPrimary,
                                  margin: "0 0 0.375rem 0",
                                  lineHeight: 1.2,
                                }}
                                className="truncate"
                              >
                                {selectedProject.projectTitle}
                              </h4>
                              
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[rgb(124,94,66)]">
                                <span className="flex items-center gap-1">
                                  <Users style={{ width: "0.875rem", height: "0.875rem", color: colors.primary }} />
                                  {selectedProject.Teamname}
                                </span>
                                <span className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.divider }} />
                                <span className="flex items-center gap-1">
                                  <Calendar style={{ width: "0.875rem", height: "0.875rem", color: colors.primary }} />
                                  {selectedProject.createdAt}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                              <span
                                className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-center"
                                style={{
                                  backgroundColor: `${colors.primary}12`,
                                  color: colors.primary,
                                  border: `1px solid ${colors.border}`,
                                }}
                              >
                                {selectedProject.projectCategory}
                              </span>
                              {selectedProject.projectType && (
                                <span
                                  className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-center"
                                  style={{
                                    backgroundColor: `${colors.secondary}12`,
                                    color: colors.secondary,
                                    border: `1px solid rgba(180, 83, 9, 0.25)`,
                                  }}
                                >
                                  {formatProjectType(selectedProject.projectType)}
                                </span>
                              )}
                              {selectedProject.projectPhase && (
                                <span
                                  className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-center"
                                  style={{
                                    backgroundColor: `${colors.success}12`,
                                    color: colors.success,
                                    border: `1px solid rgba(16, 185, 129, 0.25)`,
                                  }}
                                >
                                  {formatProjectPhase(selectedProject.projectPhase)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* About Project Block */}
                        <div
                          className="rounded-2xl p-5"
                          style={{
                            backgroundColor: colors.cardBg,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          <h5
                            className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"
                            style={{ color: colors.textPrimary }}
                          >
                            <FileText style={{ width: "1rem", height: "1rem", color: colors.primary }} />
                            About the Project
                          </h5>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              lineHeight: "1.6",
                              margin: 0,
                              color: colors.textSecondary,
                            }}
                          >
                            {selectedProject.description}
                          </p>
                        </div>

                        {/* Project Aim Block */}
                        {selectedProject.aim && (
                          <div
                            className="rounded-2xl p-5"
                            style={{
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`,
                            }}
                          >
                            <h5
                              className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"
                              style={{ color: colors.textPrimary }}
                            >
                              <Target style={{ width: "1rem", height: "1rem", color: colors.primary }} />
                              Project Aim & Objectives
                            </h5>
                            <p
                              style={{
                                fontSize: "0.875rem",
                                lineHeight: "1.6",
                                margin: 0,
                                color: colors.textSecondary,
                              }}
                            >
                              {selectedProject.aim}
                            </p>
                          </div>
                        )}

                        {/* Problem Statement Block */}
                        {selectedProject.problemIdentified && (
                          <div
                            className="rounded-2xl p-5"
                            style={{
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`,
                            }}
                          >
                            <h5
                              className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"
                              style={{ color: colors.textPrimary }}
                            >
                              <HelpCircle style={{ width: "1rem", height: "1rem", color: colors.primary }} />
                              Problem Statement
                            </h5>
                            <p
                              style={{
                                fontSize: "0.875rem",
                                lineHeight: "1.6",
                                margin: 0,
                                color: colors.textSecondary,
                              }}
                            >
                              {selectedProject.problemIdentified}
                            </p>
                          </div>
                        )}

                        {/* Vision & Mission Block */}
                        {(selectedProject.vision || selectedProject.mission) && (
                          <div
                            className="rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
                            style={{
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`,
                            }}
                          >
                            {selectedProject.vision && (
                              <div>
                                <h5
                                  className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"
                                  style={{ color: colors.textPrimary }}
                                >
                                  <Compass style={{ width: "0.875rem", height: "0.875rem", color: colors.primary }} />
                                  Vision
                                </h5>
                                <p
                                  style={{
                                    fontSize: "0.8125rem",
                                    lineHeight: "1.5",
                                    margin: 0,
                                    color: colors.textSecondary,
                                  }}
                                >
                                  {selectedProject.vision}
                                </p>
                              </div>
                            )}
                            {selectedProject.mission && (
                              <div>
                                <h5
                                  className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"
                                  style={{ color: colors.textPrimary }}
                                >
                                  <Compass style={{ width: "0.875rem", height: "0.875rem", color: colors.primary }} />
                                  Mission
                                </h5>
                                <p
                                  style={{
                                    fontSize: "0.8125rem",
                                    lineHeight: "1.5",
                                    margin: 0,
                                    color: colors.textSecondary,
                                  }}
                                >
                                  {selectedProject.mission}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Technologies Tags */}
                        {selectedProject.technologies && selectedProject.technologies.length > 0 && (
                          <div
                            className="rounded-2xl p-5"
                            style={{
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`,
                            }}
                          >
                            <h5
                              className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"
                              style={{ color: colors.textPrimary }}
                            >
                              <Tag style={{ width: "1rem", height: "1rem", color: colors.primary }} />
                              Tech Stack
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {selectedProject.technologies.map((tech, index) => (
                                <span
                                  key={index}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                                  style={{
                                    backgroundColor: `${colors.primary}08`,
                                    color: colors.primary,
                                    border: `1px solid ${colors.border}`,
                                  }}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Column 2: Team Roster & Request Drawer (lg:col-span-5) */}
                      <div className="lg:col-span-5 space-y-5">
                        
                        {/* Members Roster Card */}
                        {selectedProject.members && selectedProject.members.length > 0 && (
                          <div
                            className="rounded-2xl p-5"
                            style={{
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`,
                            }}
                          >
                            <h5
                              className="text-xs font-bold uppercase tracking-wider mb-4 flex items-center justify-between"
                              style={{ color: colors.textPrimary }}
                            >
                              <span className="flex items-center gap-1.5">
                                <Users style={{ width: "1rem", height: "1rem", color: colors.primary }} />
                                Active Roster
                              </span>
                              <span
                                className="px-2 py-0.5 rounded-full text-[10px]"
                                style={{ backgroundColor: `${colors.primary}12`, color: colors.primary }}
                              >
                                {selectedProject.members.length} member{selectedProject.members.length !== 1 ? 's' : ''}
                              </span>
                            </h5>

                            <div className="space-y-3">
                              {selectedProject.members.slice(0, 4).map((member, index) => (
                                <div
                                  key={index}
                                  className="flex items-center gap-3 p-2.5 rounded-xl transition-all"
                                  style={{
                                    backgroundColor: colors.surface,
                                    border: `1px solid ${colors.border}`,
                                  }}
                                >
                                  <div
                                    style={{
                                      width: "2.25rem",
                                      height: "2.25rem",
                                      borderRadius: "0.5rem",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      fontSize: "0.875rem",
                                      fontWeight: 700,
                                      background: colors.gradientSecondary,
                                      color: "white",
                                    }}
                                  >
                                    {member.name?.charAt(0) || "U"}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p
                                      style={{
                                        fontSize: "0.875rem",
                                        fontWeight: 600,
                                        margin: 0,
                                        color: colors.textPrimary,
                                      }}
                                      className="truncate"
                                    >
                                      {member.name}
                                    </p>
                                    <p
                                      style={{
                                        fontSize: "0.75rem",
                                        margin: 0,
                                        color: colors.textTertiary,
                                      }}
                                      className="truncate"
                                    >
                                      {member.role || "Team Member"}
                                    </p>
                                  </div>
                                </div>
                              ))}

                              {selectedProject.members.length > 4 && (
                                <p
                                  style={{
                                    fontSize: "0.75rem",
                                    textAlign: "center",
                                    margin: "0.5rem 0 0 0",
                                    color: colors.textTertiary,
                                    fontWeight: 500,
                                  }}
                                >
                                  +{selectedProject.members.length - 4} more team members
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Request Deck Action box */}
                        <div
                          className="rounded-2xl p-5 text-center space-y-4"
                          style={{
                            background: `linear-gradient(135deg, ${colors.surface}, ${colors.cardBg})`,
                            border: `2px dashed ${colors.border}`,
                          }}
                        >
                          <div className="space-y-1.5">
                            <h6 className="text-sm font-bold" style={{ color: colors.textPrimary }}>
                              Ready to join this project?
                            </h6>
                            <p className="text-xs" style={{ color: colors.textTertiary }}>
                              Sending a request will notify the project leader for approval.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <motion.button
                              whileHover={{ scale: 1.02, y: -1 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleJoinProject(selectedProject.id)}
                              disabled={isJoining}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                borderRadius: "0.75rem",
                                fontSize: "0.875rem",
                                fontWeight: 600,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "0.5rem",
                                background: colors.gradientPrimary,
                                color: "white",
                                boxShadow: `0 8px 16px ${colors.primary}25`,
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
                                  <CheckCircle style={{ width: "1rem", height: "1rem" }} />
                                  Send Join Request
                                </>
                              )}
                            </motion.button>

                            <button
                              onClick={() => setSelectedProject(null)}
                              className="text-xs font-semibold transition-all hover:underline"
                              style={{
                                color: colors.textSecondary,
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                padding: "0.5rem 0",
                              }}
                            >
                              Back to Search
                            </button>
                          </div>

                          {/* Success alert inside execution box */}
                          {isJoining && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              style={{
                                padding: "0.625rem",
                                borderRadius: "0.5rem",
                                fontSize: "0.75rem",
                                fontWeight: 500,
                                backgroundColor: `${colors.success}12`,
                                color: colors.success,
                                border: `1px solid ${colors.success}25`,
                              }}
                            >
                              Join request sent successfully!
                            </motion.div>
                          )}
                        </div>
                      </div>

                    </div>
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
