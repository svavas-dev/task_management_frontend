// @/pages/User/Dashboard/JoinProjectModal.tsx
import React, { useState } from "react";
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
import {
  searchProjects,
  getProjectById,
  sendProjectRequest,
} from "@/services/pis.service";
import { JoinProjectModalProps, SearchResult, ProjectDetails } from "./types";

// Your elegant cream/beige color palette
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
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning: "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger: "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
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

  React.useEffect(() => {
    if (!isOpen) {
      setSelectedProject(null);
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ 
            backgroundColor: 'rgba(79, 60, 42, 0.6)',
            backdropFilter: 'blur(8px)'
          }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={`relative rounded-2xl overflow-hidden transition-all duration-300 ${
              selectedProject ? "max-w-3xl" : "max-w-2xl"
            } w-full`}
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 24px 48px rgba(79, 60, 42, 0.16)`
            }}
          >
            {/* Top Accent Bar */}
            <div 
              className="absolute top-0 left-0 right-0 h-1"
              style={{ 
                background: colors.gradientPrimary,
                opacity: 0.8
              }}
            />

            {/* Header */}
            <div className="relative p-6 pb-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {selectedProject && (
                    <motion.button
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.1, x: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSelectedProject(null)}
                      className="p-2 rounded-lg transition-all"
                      style={{ 
                        backgroundColor: `${colors.primary}08`,
                        color: colors.primary
                      }}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
                      style={{ 
                        background: colors.gradientPrimary,
                        boxShadow: `0 4px 12px ${colors.primary}30`
                      }}
                    >
                      {selectedProject ? (
                        <FileText className="w-5 h-5 text-white" />
                      ) : (
                        <Search className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 
                        className="text-xl font-bold tracking-tight"
                        style={{ 
                          color: colors.textPrimary,
                          letterSpacing: '-0.02em'
                        }}
                      >
                        {selectedProject ? "Project Preview" : "Join a Project"}
                      </h3>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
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
                  className="p-2 rounded-lg transition-all"
                  style={{ 
                    backgroundColor: `${colors.primary}08`,
                    color: colors.textSecondary
                  }}
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {!selectedProject ? (
                <div className="space-y-5">
                  {/* Search Input */}
                  <div className="relative">
                    <div 
                      className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                      style={{ color: colors.textTertiary }}
                    >
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearchProjects(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-sm transition-all"
                      style={{ 
                        backgroundColor: colors.cardBg,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary,
                        outline: 'none'
                      }}
                      placeholder="Search by project name or team..."
                      autoFocus
                    />
                    {searchQuery && (
                      <button
                        onClick={() => handleSearchProjects("")}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                        style={{ color: colors.textTertiary }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Results Section */}
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                    {isSearching && (
                      <div className="flex flex-col items-center justify-center py-12">
                        <div className="relative">
                          <Loader2 className="w-10 h-10 animate-spin" style={{ color: colors.primary }} />
                          <div 
                            className="absolute inset-0 rounded-full opacity-20"
                            style={{ 
                              background: `radial-gradient(circle, ${colors.primary} 0%, transparent 70%)`,
                              filter: 'blur(8px)'
                            }}
                          />
                        </div>
                        <p className="text-sm mt-4" style={{ color: colors.textSecondary }}>
                          Searching projects...
                        </p>
                      </div>
                    )}

                    {!isSearching && searchResults.length === 0 && searchQuery && (
                      <div className="flex flex-col items-center justify-center py-12">
                        <div 
                          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                          style={{ backgroundColor: `${colors.primary}08` }}
                        >
                          <Folder className="w-8 h-8" style={{ color: colors.textTertiary }} />
                        </div>
                        <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                          No projects found
                        </p>
                        <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                          Try a different search term
                        </p>
                      </div>
                    )}

                    {!isSearching && !searchQuery && (
                      <div className="flex flex-col items-center justify-center py-12">
                        <div 
                          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                          style={{ backgroundColor: `${colors.primary}08` }}
                        >
                          <Search className="w-8 h-8" style={{ color: colors.textTertiary }} />
                        </div>
                        <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                          Start typing to search
                        </p>
                        <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                          Search by project name or team name
                        </p>
                      </div>
                    )}

                    {searchResults.map((project, index) => (
                      <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -2, boxShadow: `0 8px 16px ${colors.shadowStrong}` }}
                        className="p-4 rounded-xl cursor-pointer transition-all group"
                        style={{ 
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                        }}
                        onClick={() => handleViewProject(project.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div 
                              className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform"
                              style={{ 
                                background: colors.gradientPrimary,
                                boxShadow: `0 4px 12px ${colors.primary}30`
                              }}
                            >
                              <Folder className="w-6 h-6 text-white" />
                            </div>
                            
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-base font-semibold" style={{ color: colors.textPrimary }}>
                                  {project.projectTitle}
                                </h4>
                                <span 
                                  className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                                  style={{ 
                                    backgroundColor: `${colors.primary}12`,
                                    color: colors.primary,
                                    border: `1px solid ${colors.border}`
                                  }}
                                >
                                  {project.projectCategory || "Project"}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5">
                                  <Users className="w-3.5 h-3.5" style={{ color: colors.textTertiary }} />
                                  <span className="text-xs" style={{ color: colors.textSecondary }}>
                                    {project.Teamname}
                                  </span>
                                </div>
                                {project.memberCount && (
                                  <>
                                    <span className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.divider }} />
                                    <div className="flex items-center gap-1.5">
                                      <Users className="w-3.5 h-3.5" style={{ color: colors.textTertiary }} />
                                      <span className="text-xs" style={{ color: colors.textSecondary }}>
                                        {project.memberCount} members
                                      </span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewProject(project.id);
                              }}
                              className="p-2 rounded-lg transition-all"
                              style={{ 
                                backgroundColor: `${colors.primary}08`,
                                color: colors.primary
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </motion.button>
                            
                            <motion.button
                              whileHover={{ scale: 1.05, y: -1 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleJoinProject(project.id);
                              }}
                              disabled={isJoining}
                              className="px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all flex items-center gap-1.5"
                              style={{ 
                                background: colors.gradientPrimary,
                                color: 'white',
                                boxShadow: `0 4px 12px ${colors.primary}30`,
                                opacity: isJoining ? 0.6 : 1
                              }}
                            >
                              {isJoining ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : null}
                              <span>Join</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Project Details View */
                <div className="space-y-5">
                  {isLoadingProject ? (
                    <div className="flex flex-col items-center justify-center py-16">
                      <div className="relative">
                        <Loader2 className="w-12 h-12 animate-spin" style={{ color: colors.primary }} />
                        <div 
                          className="absolute inset-0 rounded-full opacity-20"
                          style={{ 
                            background: `radial-gradient(circle, ${colors.primary} 0%, transparent 70%)`,
                            filter: 'blur(12px)'
                          }}
                        />
                      </div>
                      <p className="text-sm mt-4" style={{ color: colors.textSecondary }}>
                        Loading project details...
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Project Header Card */}
                      <div 
                        className="relative rounded-xl p-5 overflow-hidden"
                        style={{ 
                          background: `linear-gradient(135deg, ${colors.surface}, ${colors.cardBg})`,
                          border: `1px solid ${colors.border}`
                        }}
                      >
                        {/* Decorative Pattern */}
                        <div 
                          className="absolute inset-0 opacity-10"
                          style={{
                            backgroundImage: `radial-gradient(${colors.primary}20 1px, transparent 1px)`,
                            backgroundSize: '20px 20px'
                          }}
                        />
                        
                        <div className="relative">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                              <div 
                                className="w-16 h-16 rounded-xl flex items-center justify-center shadow-lg"
                                style={{ 
                                  background: colors.gradientPrimary,
                                  boxShadow: `0 8px 16px ${colors.primary}30`
                                }}
                              >
                                <Folder className="w-8 h-8 text-white" />
                              </div>
                              
                              <div>
                                <h2 className="text-2xl font-bold mb-2" style={{ color: colors.textPrimary }}>
                                  {selectedProject.projectTitle}
                                </h2>
                                
                                <div className="flex flex-wrap items-center gap-3">
                                  <div className="flex items-center gap-1.5">
                                    <Users className="w-4 h-4" style={{ color: colors.primary }} />
                                    <span className="text-sm" style={{ color: colors.textSecondary }}>
                                      {selectedProject.Teamname}
                                    </span>
                                  </div>
                                  <span className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.divider }} />
                                  <div className="flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4" style={{ color: colors.primary }} />
                                    <span className="text-sm" style={{ color: colors.textSecondary }}>
                                      {selectedProject.createdAt}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <span 
                              className="px-3 py-1.5 rounded-full text-xs font-semibold"
                              style={{ 
                                backgroundColor: `${colors.primary}12`,
                                color: colors.primary,
                                border: `1px solid ${colors.border}`
                              }}
                            >
                              {selectedProject.projectCategory}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <div 
                        className="p-5 rounded-xl"
                        style={{ 
                          backgroundColor: colors.cardBg,
                          border: `1px solid ${colors.border}`
                        }}
                      >
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
                          <FileText className="w-4 h-4" style={{ color: colors.primary }} />
                          About the Project
                        </h4>
                        <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
                          {selectedProject.description}
                        </p>
                      </div>

                      {/* Technologies & Members Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedProject.technologies && selectedProject.technologies.length > 0 && (
                          <div 
                            className="p-5 rounded-xl"
                            style={{ 
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`
                            }}
                          >
                            <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
                              <Tag className="w-4 h-4" style={{ color: colors.primary }} />
                              Technologies
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {selectedProject.technologies.map((tech, index) => (
                                <span
                                  key={index}
                                  className="px-3 py-1.5 rounded-lg text-xs font-medium"
                                  style={{ 
                                    backgroundColor: `${colors.primary}08`,
                                    color: colors.primary,
                                    border: `1px solid ${colors.border}`
                                  }}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {selectedProject.members && selectedProject.members.length > 0 && (
                          <div 
                            className="p-5 rounded-xl"
                            style={{ 
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`
                            }}
                          >
                            <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
                              <Users className="w-4 h-4" style={{ color: colors.primary }} />
                              Team Members ({selectedProject.members.length})
                            </h4>
                            <div className="space-y-2">
                              {selectedProject.members.slice(0, 3).map((member, index) => (
                                <div
                                  key={index}
                                  className="flex items-center gap-3 p-2 rounded-lg"
                                  style={{ backgroundColor: colors.surface }}
                                >
                                  <div 
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                                    style={{ 
                                      background: colors.gradientSecondary,
                                      color: 'white'
                                    }}
                                  >
                                    {member.name?.charAt(0) || "U"}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                                      {member.name}
                                    </p>
                                    <p className="text-xs" style={{ color: colors.textTertiary }}>
                                      {member.role || "Member"}
                                    </p>
                                  </div>
                                </div>
                              ))}
                              {selectedProject.members.length > 3 && (
                                <p className="text-xs text-center mt-2" style={{ color: colors.textTertiary }}>
                                  +{selectedProject.members.length - 3} more members
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-2">
                        <motion.button
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedProject(null)}
                          className="flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                          style={{ 
                            backgroundColor: `${colors.primary}08`,
                            border: `1px solid ${colors.border}`,
                            color: colors.textSecondary
                          }}
                        >
                          Back to Search
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleJoinProject(selectedProject.id)}
                          disabled={isJoining}
                          className="flex-1 px-4 py-3 rounded-xl text-sm font-medium shadow-lg flex items-center justify-center gap-2 transition-all"
                          style={{ 
                            background: colors.gradientPrimary,
                            color: 'white',
                            boxShadow: `0 8px 16px ${colors.primary}30`,
                            opacity: isJoining ? 0.8 : 1
                          }}
                        >
                          {isJoining ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Sending Request...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4" />
                              Send Join Request
                              <ChevronRight className="w-4 h-4 ml-auto" />
                            </>
                          )}
                        </motion.button>
                      </div>

                      {/* Success Message (shown briefly) */}
                      {isJoining && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 p-3 rounded-lg text-center text-sm"
                          style={{ 
                            backgroundColor: `${colors.success}12`,
                            color: colors.success,
                            border: `1px solid ${colors.success}30`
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
    </AnimatePresence>
  );
};

export default JoinProjectModal;