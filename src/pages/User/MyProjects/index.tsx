// @/pages/User/MyProjects/index.tsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Filter } from "lucide-react";
import { getMyProjects, getUserRoleInProject } from "@/services/pis.service";
import { EventService } from "@/services/event.service";
import { DashboardProject } from "@/pages/User/Dashboard/types";
import { useProjectData } from "@/hooks/useProjectData";
import ProjectCard from "@/pages/User/MyProjects/projectCard";
import EmptyState from "@/pages/User/MyProjects/emptyState";
import { ProjectsPageSkeleton } from "@/components/skeleton";
import { useAuth } from "@/hooks/useAuth";

type WorkspaceItem = 
  | { type: "project"; data: DashboardProject }
  | { type: "event"; data: Event };

const MyProjects: React.FC = () => {
  const navigate = useNavigate();
  const { activeView } = useAuth();

  // State
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<"all" | "projects" | "events">("all");

  // Fetch project data (progress, members, roles)
  const { projectProgress, projectMembers, userRole, loading } = useProjectData(projects);

  // Fetch projects and events on mount
  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      setIsLoading(true);
      const [projectsRes, eventsRes] = await Promise.all([
        getMyProjects().catch(() => ({ data: { data: [] } })),
        EventService.getEvents().catch(() => [])
      ]);

      const projectData: DashboardProject[] = projectsRes.data?.data || projectsRes.data || [];
      const eventData: Event[] = Array.isArray(eventsRes) ? eventsRes : [];

      // Fetch user role for each project in parallel
      const projectsWithRoles = await Promise.all(
        projectData.map(async (project: any) => {
          try {
            const roleRes = await getUserRoleInProject(project.id);
            return { ...project, userRole: roleRes?.role || "" };
          } catch {
            return { ...project, userRole: "" };
          }
        })
      );

      // Filter projects based on activeView
      let filteredProjects: any[];
      if (activeView === "mentor") {
        filteredProjects = projectsWithRoles.filter((p: any) => {
          const roleStr = p.userRole?.toLowerCase() || "";
          return roleStr.includes("mentor") || roleStr.includes("advisor");
        });
      } else {
        filteredProjects = projectsWithRoles.filter((p: any) => {
          const roleStr = p.userRole?.toLowerCase() || "";
          return !roleStr.includes("mentor") && !roleStr.includes("advisor");
        });
      }

      setProjects(filteredProjects);
      setEvents(eventData);
    } catch (err) {
      console.error("Failed to fetch workspaces", err);
      setProjects([]);
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Build ongoing vs completed workspace items
  const ongoingItems: WorkspaceItem[] = [];
  const completedItems: WorkspaceItem[] = [];

  if (filterType === "all" || filterType === "events") {
    events.forEach((evt) => {
      const e = evt as any;
      const isCompleted = e.status === "COMPLETED" || (e.end_date && new Date(e.end_date) < new Date());
      if (isCompleted) {
        completedItems.push({ type: "event", data: evt });
      } else {
        ongoingItems.push({ type: "event", data: evt });
      }
    });
  }

  if (filterType === "all" || filterType === "projects") {
    projects.forEach((proj) => {
      const progress = projectProgress[proj.id] ?? proj.progress ?? 0;
      const isCompleted = progress === 100 || proj.status === "completed";
      if (isCompleted) {
        completedItems.push({ type: "project", data: proj });
      } else {
        ongoingItems.push({ type: "project", data: proj });
      }
    });
  }

  const totalItemsCount = ongoingItems.length + completedItems.length;

  return (
    <div className="w-full px-3 pt-0 pb-4">
      <div className="relative">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-1 space-y-8"
        >
          {/* Header Controls (Filter Dropdown) */}
          <div className="flex justify-end items-center mb-2">
            <div className="flex items-center gap-2 bg-[#F4EFE6] px-3 py-1.5 rounded-xl border border-[#E8DFD1]">
              <Filter className="w-3.5 h-3.5 text-[#6C5F56]" />
              <span className="text-xs font-bold text-[#6C5F56]">Filter Workspaces:</span>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="bg-transparent text-xs font-black text-[#2C2523] outline-none cursor-pointer"
              >
                <option value="all">All Workspaces ({projects.length + events.length})</option>
                <option value="projects">Projects Only ({projects.length})</option>
                <option value="events">Events Only ({events.length})</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <ProjectsPageSkeleton />
          ) : totalItemsCount === 0 ? (
            <EmptyState
              onCreateClick={() => {}}
              onJoinClick={() => {}}
              hideActions={true}
            />
          ) : (
            <>
              {/* Section 1: Ongoing Projects and Events */}
              {ongoingItems.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold flex items-center gap-2 text-[#2C2523]">
                      <span className="w-1.5 h-5 rounded-full bg-[#2D5A27]" />
                      Ongoing Projects and Events ({ongoingItems.length})
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {ongoingItems.map((item, index) => {
                      if (item.type === "event") {
                        const evt = item.data as any;
                        return (
                          <ProjectCard
                            key={`event-ongoing-${evt.id}`}
                            project={{
                              id: evt.id,
                              projectTitle: evt.name || "Hackathon Event",
                              Teamname: evt.code ? `Code: ${evt.code}` : "Event Workspace",
                              projectCategory: evt.mode || evt.event_mode ? `Mode: ${evt.mode || evt.event_mode}` : "Hackathon",
                              memberCount: 1,
                              progress: 100,
                              status: evt.status || "Active",
                            }}
                            index={index}
                            progress={100}
                            members={[]}
                            role="PARTICIPANT"
                            itemType="event"
                            onClick={() => navigate(`/events/${evt.id}`)}
                          />
                        );
                      } else {
                        const proj = item.data;
                        return (
                          <ProjectCard
                            key={`proj-ongoing-${proj.id}`}
                            project={proj}
                            index={index}
                            progress={projectProgress[proj.id] ?? proj.progress ?? 0}
                            members={projectMembers[proj.id] || []}
                            role={userRole[proj.id] || "Member"}
                            itemType="project"
                            isLoadingProgress={loading[proj.id]?.progress}
                            isLoadingMembers={loading[proj.id]?.members}
                            isLoadingRole={loading[proj.id]?.role}
                            onClick={() => navigate(`/projects/${proj.id}`)}
                          />
                        );
                      }
                    })}
                  </div>
                </div>
              )}

              {/* Section 2: Completed Projects and Events */}
              {completedItems.length > 0 && (
                <div className="space-y-4 pt-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold flex items-center gap-2 text-[#2C2523]">
                      <span className="w-1.5 h-5 rounded-full bg-[#B45309]" />
                      Completed Projects and Events ({completedItems.length})
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {completedItems.map((item, index) => {
                      if (item.type === "event") {
                        const evt = item.data as any;
                        return (
                          <ProjectCard
                            key={`event-completed-${evt.id}`}
                            project={{
                              id: evt.id,
                              projectTitle: evt.name || "Hackathon Event",
                              Teamname: evt.code ? `Code: ${evt.code}` : "Event Workspace",
                              projectCategory: evt.mode || evt.event_mode ? `Mode: ${evt.mode || evt.event_mode}` : "Completed Event",
                              memberCount: 1,
                              progress: 100,
                              status: "Completed",
                            }}
                            index={index}
                            progress={100}
                            members={[]}
                            role="PARTICIPANT"
                            itemType="event"
                            onClick={() => navigate(`/events/${evt.id}`)}
                          />
                        );
                      } else {
                        const proj = item.data;
                        return (
                          <ProjectCard
                            key={`proj-completed-${proj.id}`}
                            project={proj}
                            index={index}
                            progress={100}
                            members={projectMembers[proj.id] || []}
                            role={userRole[proj.id] || "Member"}
                            itemType="project"
                            isLoadingProgress={loading[proj.id]?.progress}
                            isLoadingMembers={loading[proj.id]?.members}
                            isLoadingRole={loading[proj.id]?.role}
                            onClick={() => navigate(`/projects/${proj.id}`)}
                          />
                        );
                      }
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default MyProjects;
