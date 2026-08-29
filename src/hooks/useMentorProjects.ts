import { useState, useEffect, useCallback } from "react";
import { getMyProjects, getallprojectmembers, getUserRoleInProject } from "@/services/pis.service";
import { EventService } from "@/services/event.service";

export interface DetailedProject {
  id: string;
  projectTitle: string;
  Teamname: string;
  projectCategory: string;
  memberCount: number;
  userRole: string;
  progress: number;
  members: any[];
  overdueTasks: number;
  totalTasks: number;
  riskLevel: "Low" | "Medium" | "High";
  csfAchievement: number;
  lastActivity: string;
}

export const useMentorProjects = (targetRole: string) => {
  const [projects, setProjects] = useState<DetailedProject[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjectsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [projectsRes, eventsRes] = await Promise.all([
        getMyProjects().catch(() => ({ data: { data: [] } })),
        EventService.getEvents().catch(() => [])
      ]);

      const rawProjects = projectsRes?.data?.data || projectsRes?.data || [];
      const allProjects = Array.isArray(rawProjects) ? rawProjects : [];
      const allEvents = Array.isArray(eventsRes) ? eventsRes : [];
      setEvents(allEvents);

      // 1. Fetch user role in each project in parallel
      const projectsWithRoles = await Promise.all(
        allProjects.map(async (project: any) => {
          try {
            const projectId = project.id || project._id;
            const roleRes = await getUserRoleInProject(projectId);
            return { ...project, userRole: roleRes?.role || "" };
          } catch (err) {
            console.error(`Failed to fetch user role for project ${project.id || project._id}:`, err);
            return { ...project, userRole: "" };
          }
        })
      );

      // 2. Filter projects to match any mentor or advisor role (case-insensitive)
      const filtered = projectsWithRoles.filter((project) => {
        const roleStr = project.userRole?.toLowerCase().trim() || "";
        // Match any project where user is a mentor or advisor
        return roleStr.includes("mentor") || roleStr.includes("advisor");
      });

      // 3. For each matching project, fetch detailed information
      const detailed = await Promise.all(
        filtered.map(async (project: any) => {
          try {
            const projectId = project.id || project._id;
            const membersRes = await getallprojectmembers(projectId).catch(() => []);
            const progress = 0;
            const members = membersRes || [];

            const overdueTasks = 0;
            const totalTasks = 0;

            let riskLevel: "Low" | "Medium" | "High" = "Low";
            if (overdueTasks > 5 || (totalTasks > 0 && overdueTasks / totalTasks > 0.25)) {
              riskLevel = "High";
            } else if (overdueTasks > 1 || (totalTasks > 0 && overdueTasks / totalTasks > 0.1)) {
              riskLevel = "Medium";
            }

            return {
              id: projectId,
              projectTitle: project.projectTitle || "Untitled Project",
              Teamname: project.Teamname || project.teamName || "Unassigned Team",
              projectCategory: project.projectCategory || "Uncategorized",
              memberCount: typeof project.memberCount === "number" ? project.memberCount : members.length || 1,
              userRole: project.userRole,
              progress,
              members,
              overdueTasks,
              totalTasks,
              riskLevel,
              csfAchievement: progress,
              lastActivity: overdueTasks > 0 ? `${overdueTasks} overdue task(s)` : "Active recently",
            };
          } catch (err) {
            console.error(`Error loading project details for ${project.id}:`, err);
            return {
              id: project.id || project._id,
              projectTitle: project.projectTitle || "Untitled Project",
              Teamname: project.Teamname || "Unassigned Team",
              projectCategory: project.projectCategory || "Uncategorized",
              memberCount: typeof project.memberCount === "number" ? project.memberCount : 1,
              userRole: project.userRole,
              progress: 0,
              members: [],
              overdueTasks: 0,
              totalTasks: 0,
              riskLevel: "Low" as const,
              csfAchievement: 0,
              lastActivity: "Unknown",
            };
          }
        })
      );

      setProjects(detailed);
    } catch (err) {
      console.error("Failed to load mentor/advisor projects:", err);
      setError("Failed to fetch projects data");
    } finally {
      setLoading(false);
    }
  }, [targetRole]);

  useEffect(() => {
    fetchProjectsData();
  }, [fetchProjectsData]);

  return {
    projects,
    events,
    loading,
    error,
    refresh: fetchProjectsData,
  };
};
