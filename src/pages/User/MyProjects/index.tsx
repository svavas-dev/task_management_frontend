// @/pages/User/MyProjects/index.tsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, TrendingUp, Award, Clock } from "lucide-react";
import { getMyProjects, registerProject } from "@/services/pis.service";
import { DashboardProject } from "@/pages/User/Dashboard/types";
import CreateProjectModal from "@/pages/User/Dashboard/CreateProjectModal/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/joinProjectModal";
import { colors } from "@/pages/User/MyProjects/constants/colours";
import { useProjectData } from "@/hooks/useProjectData";
import ProjectHeader from "@/pages/User/MyProjects/projectHeader";
import ProjectCard from "@/pages/User/MyProjects/projectCard";
import EmptyState from "@/pages/User/MyProjects/emptyState";

const MyProjects: React.FC = () => {
  const navigate = useNavigate();

  // State
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<DashboardProject[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Modal states
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  // Fetch project data
  const { projectProgress, projectMembers, userRole, loading } =
    useProjectData(projects);

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  // Filter projects
  useEffect(() => {
    let filtered = [...projects];

    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.projectTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.Teamname?.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((p) => {
        const progress = projectProgress[p.id] ?? p.progress ?? 0;
        if (statusFilter === "active") return progress > 0 && progress < 100;
        if (statusFilter === "completed") return progress === 100;
        if (statusFilter === "planning") return progress === 0;
        return true;
      });
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter((p) => p.projectCategory === categoryFilter);
    }

    setFilteredProjects(filtered);
  }, [searchQuery, statusFilter, categoryFilter, projects, projectProgress]);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const projectsRes = await getMyProjects();
      const projectData: DashboardProject[] = projectsRes.data.data || [];
      setProjects(projectData);
      setFilteredProjects(projectData);
    } catch (err) {
      console.error("Failed to fetch projects", err);
      setProjects([]);
      setFilteredProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProjectSubmit = async () => {
    if (!teamName.trim() || !projectTitle.trim() || !projectCategory.trim())
      return;
    setIsCreating(true);
    try {
      await registerProject({
        Teamname: teamName,
        projectTitle,
        projectCategory,
      });
      setShowCreateModal(false);
      setTeamName("");
      setProjectTitle("");
      setProjectCategory("");
      await fetchProjects();
    } catch (err) {
      console.error(err);
      alert("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  };

  const categories = Array.from(
    new Set(projects.map((p) => p.projectCategory).filter(Boolean)),
  );
  const activeCount = projects.filter((p) => {
    const progress = projectProgress[p.id] ?? p.progress ?? 0;
    return progress > 0 && progress < 100;
  }).length;

  const totalMembers = Object.values(projectMembers).reduce(
    (sum, members) => sum + members.length,
    0,
  );
  const avgProgress =
    projects.length > 0
      ? Math.round(
          Object.values(projectProgress).reduce((a, b) => a + b, 0) /
            (Object.values(projectProgress).length || 1),
        )
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF0E6] via-white to-[#F5DEB3] p-4 md:p-6">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gradient-to-r from-[#8B4513]/5 to-[#D2691E]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gradient-to-r from-[#228B22]/5 to-[#32CD32]/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <ProjectHeader
          totalProjects={projects.length}
          activeCount={activeCount}
          categoriesCount={categories.length}
          totalMembers={totalMembers}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          categories={categories}
          onClearFilters={() => {
            setSearchQuery("");
            setStatusFilter("all");
            setCategoryFilter("all");
          }}
          onJoinClick={() => setShowJoinModal(true)}
          onCreateClick={() => setShowCreateModal(true)}
          showClearButton={
            !!(
              searchQuery ||
              statusFilter !== "all" ||
              categoryFilter !== "all"
            )
          }
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: colors.primary }}
              />
            </div>
          ) : filteredProjects.length === 0 ? (
            <EmptyState
              hasFilters={
                !!(
                  searchQuery ||
                  statusFilter !== "all" ||
                  categoryFilter !== "all"
                )
              }
              onClearFilters={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setCategoryFilter("all");
              }}
              onCreateClick={() => setShowCreateModal(true)}
              onJoinClick={() => setShowJoinModal(true)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  progress={
                    projectProgress[project.id] ?? project.progress ?? 0
                  }
                  members={projectMembers[project.id] || []}
                  role={userRole[project.id] || "Member"}
                  isLoadingProgress={loading[project.id]?.progress}
                  isLoadingMembers={loading[project.id]?.members}
                  isLoadingRole={loading[project.id]?.role}
                  onClick={() => navigate(`/projects/${project.id}`)}
                />
              ))}
            </div>
          )}
        </motion.div>

        {filteredProjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-center gap-6 pt-4 text-sm"
            style={{ color: colors.textTertiary }}
          >
            <div className="flex items-center gap-2">
              <TrendingUp
                className="w-4 h-4"
                style={{ color: colors.primary }}
              />
              <span>
                Avg. progress:{" "}
                <span
                  className="font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  {avgProgress}%
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" style={{ color: colors.warning }} />
              <span>
                Completion rate:{" "}
                <span
                  className="font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  {Math.round(
                    (Object.values(projectProgress).filter((p) => p === 100)
                      .length /
                      (Object.values(projectProgress).length || 1)) *
                      100,
                  )}
                  %
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" style={{ color: colors.secondary }} />
              <span>
                Last active:{" "}
                <span
                  className="font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  Today
                </span>
              </span>
            </div>
          </motion.div>
        )}
      </div>

      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        teamName={teamName}
        setTeamName={setTeamName}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectCategory={projectCategory}
        setProjectCategory={setProjectCategory}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
        handleCreateProjectSubmit={handleCreateProjectSubmit}
      />

      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
        setUserHasProjects={fetchProjects}
      />
    </div>
  );
};

export default MyProjects;
