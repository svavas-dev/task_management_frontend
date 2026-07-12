// src/pages/IndustryMentor/Dashboard/index.tsx
import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { useMentorProjects } from "@/hooks/useMentorProjects";
import { ProjectsPageSkeleton } from "@/components/skeleton";
import { ProjectHealth } from "@/pages/Mentor/types";
import { routes } from "@/config/routes";

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const IndustryMentorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { projects, loading } = useMentorProjects("Industry Mentor");

  if (loading) {
    return <ProjectsPageSkeleton />;
  }

  // Project Health Cards Data
  const projectHealthData: ProjectHealth[] = projects.map((p) => ({
    id: p.id,
    name: p.projectTitle,
    team: p.Teamname,
    progress: p.progress,
    riskLevel: p.riskLevel,
    overdueTasks: p.overdueTasks,
    lastActivity: p.lastActivity || "Updated recently",
    csfAchievement: p.csfAchievement ?? p.progress,
  }));

  const visibleProjects = projectHealthData.slice(0, 3);
  const hasMoreProjects = projectHealthData.length > 3;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F9FAFB" }}>
      <div className="w-full px-3 pt-3 pb-2 space-y-8">
        {/* Projects Assigned Section at the very top */}
        {projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 rounded-3xl"
            style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center bg-white/60">
              <Briefcase className="w-6 h-6" style={{ color: colors.weatheredSaddle }} />
            </div>
            <h3 className="text-lg font-bold mb-2" style={{ color: colors.espresso }}>No Assigned Projects</h3>
            <p className="text-sm max-w-md mx-auto" style={{ color: colors.weatheredSaddle }}>
              You currently have no projects assigned to you as a mentor or advisor.
            </p>
          </motion.div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center space-x-2" style={{ color: colors.espresso }}>
                <Briefcase className="w-5 h-5" style={{ color: colors.desertSaddle }} />
                <span>Assigned Projects</span>
              </h2>
              {hasMoreProjects && (
                <button
                  onClick={() => navigate(routes.projects)}
                  className="text-xs font-bold transition-all hover:opacity-85"
                  style={{ color: colors.desertSaddle }}
                >
                  View More
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="rounded-3xl p-6 hover:shadow-xl transition-all cursor-pointer border border-transparent hover:border-orange-500/20 shadow-sm"
                  style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="text-left">
                      <h3 className="font-bold text-sm line-clamp-1" style={{ color: colors.espresso }}>{project.name}</h3>
                      <p className="text-[10px] font-medium mt-1 text-left" style={{ color: colors.weatheredSaddle }}>{project.team}</p>
                    </div>
                    <span 
                      className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider flex-shrink-0"
                      style={{
                        backgroundColor: colors.beige,
                        color: project.riskLevel === "Low" ? colors.espresso :
                               project.riskLevel === "Medium" ? colors.weatheredSaddle :
                               colors.desertSaddle,
                        border: `1px solid ${project.riskLevel === "High" ? colors.desertSaddle : colors.weatheredSaddle}40`
                      }}
                    >
                      {project.riskLevel} Risk
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-[10px] mb-1.5 font-bold">
                        <span style={{ color: colors.weatheredSaddle }}>Current Progress</span>
                        <span style={{ color: colors.espresso }}>{project.progress}%</span>
                      </div>
                      <div className="w-full rounded-full h-1.5 bg-gray-200 shadow-inner overflow-hidden">
                        <div 
                          className="h-1.5 rounded-full transition-all duration-1000 animate-pulse" 
                          style={{ width: `${project.progress}%`, backgroundColor: colors.desertSaddle }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold tracking-tight">
                      <div className="p-2 rounded-lg bg-white/50 border border-gray-100 text-left">
                        <p style={{ color: colors.weatheredSaddle }}>Overdue Tasks</p>
                        <p className="text-sm mt-0.5 font-black text-left" style={{ color: project.overdueTasks > 0 ? colors.desertSaddle : colors.espresso }}>
                          {project.overdueTasks}
                        </p>
                      </div>
                      <div className="p-2 rounded-lg bg-white/50 border border-gray-100 text-left">
                        <p style={{ color: colors.weatheredSaddle }}>CSF Score</p>
                        <p className="text-sm mt-0.5 font-black text-left" style={{ color: colors.espresso }}>{project.csfAchievement}%</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IndustryMentorDashboard;
