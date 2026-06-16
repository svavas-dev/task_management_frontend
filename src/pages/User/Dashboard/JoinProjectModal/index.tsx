import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { ChevronLeft, FileText, Search, X } from "lucide-react";

import { colors, JoinProjectModalProps, ProjectDetails as ProjectDetailsType } from "@/pages/User/Dashboard/JoinProjectModal/types";
import SearchSection from "@/pages/User/Dashboard/JoinProjectModal/searchSection";
import ProjectDetailsComponent from "@/pages/User/Dashboard/JoinProjectModal/projectDetails"; // Renamed import
import {
  searchProjects,
  getProjectById,
  sendProjectRequest,
} from "@/services/pis.service";

const JoinProjectModal: React.FC<JoinProjectModalProps> = ({
  isOpen,
  onClose,
  isJoining,
  setIsJoining,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectDetailsType | null>(
    null,
  );
  const [isLoadingProject, setIsLoadingProject] = useState(false);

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

    const fallbackDetails: ProjectDetailsType = searchProj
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
        const projectDetails: ProjectDetailsType = {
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

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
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

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleOverlayClick}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
          }}
        >
          <motion.div
            ref={modalContentRef}
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              borderRadius: "1rem",
              overflow: "hidden",
              transition: "all 300ms",
              maxWidth: selectedProject ? "48rem" : "42rem",
              width: "100%",
              backgroundColor: colors.surface,
              backgroundImage: `linear-gradient(to bottom right, ${colors.surface}, ${colors.background})`,
              border: `1px solid ${colors.border}`,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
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
                <SearchSection
                  searchQuery={searchQuery}
                  onSearch={handleSearchProjects}
                  onClear={() => handleSearchProjects("")}
                  isSearching={isSearching}
                  searchResults={searchResults}
                  onViewProject={handleViewProject}
                  onJoinProject={handleJoinProject}
                  isJoining={isJoining}
                />
              ) : (
                <ProjectDetailsComponent
                  project={selectedProject}
                  isLoading={isLoadingProject}
                  onBack={() => setSelectedProject(null)}
                  onJoin={handleJoinProject}
                  isJoining={isJoining}
                />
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