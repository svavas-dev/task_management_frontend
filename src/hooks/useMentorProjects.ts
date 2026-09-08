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
  eventId?: string;
  isEventTeam?: boolean;
}

export const useMentorProjects = (targetRole: string = "Functional Mentor") => {
  const [projects, setProjects] = useState<DetailedProject[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjectsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [projectsRes, eventsRes, mentoredTeamsRes] = await Promise.all([
        getMyProjects().catch(() => ({ data: { data: [] } })),
        EventService.getEvents().catch(() => []),
        EventService.getMyMentoredTeams().catch(() => [])
      ]);

      const rawProjects = projectsRes?.data?.data || projectsRes?.data || [];
      const allProjects = Array.isArray(rawProjects) ? rawProjects : [];
      const allEvents = Array.isArray(eventsRes) ? eventsRes : [];
      const allMentoredTeams = Array.isArray(mentoredTeamsRes) ? mentoredTeamsRes : [];

      // 1. Only include events where user has mentor/advisor/manager role
      const mentorEvents = allEvents.filter((e: any) => {
        const r = (e.role || '').toLowerCase();
        return r.includes('mentor') || r.includes('advisor') || r.includes('manager') || r.includes('admin');
      });
      setEvents(mentorEvents);

      // 2. Fetch user role in PIS projects in parallel
      const projectsWithRoles = await Promise.all(
        allProjects.map(async (project: any) => {
          try {
            const projectId = project.id || project._id;
            const roleRes = await getUserRoleInProject(projectId);
            return { ...project, userRole: roleRes?.role || "" };
          } catch (err) {
            return { ...project, userRole: "" };
          }
        })
      );

      // Filter projects to match mentor/advisor
      const filtered = projectsWithRoles.filter((project) => {
        const roleStr = project.userRole?.toLowerCase().trim() || "";
        return roleStr.includes("mentor") || roleStr.includes("advisor");
      });

      // Map PIS projects
      const detailedPIS: DetailedProject[] = await Promise.all(
        filtered.map(async (project: any) => {
          try {
            const projectId = project.id || project._id;
            const membersRes = await getallprojectmembers(projectId).catch(() => []);
            const members = membersRes || [];
            return {
              id: projectId,
              projectTitle: project.projectTitle || "Untitled Project",
              Teamname: project.Teamname || project.teamName || "Unassigned Team",
              projectCategory: project.projectCategory || "Uncategorized",
              memberCount: typeof project.memberCount === "number" ? project.memberCount : members.length || 1,
              userRole: project.userRole,
              progress: 0,
              members,
              overdueTasks: 0,
              totalTasks: 0,
              riskLevel: "Low" as const,
              csfAchievement: 0,
              lastActivity: "Active recently",
            };
          } catch {
            return {
              id: project.id || project._id,
              projectTitle: project.projectTitle || "Untitled Project",
              Teamname: project.Teamname || "Unassigned Team",
              projectCategory: project.projectCategory || "Uncategorized",
              memberCount: 1,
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

      // Map Event mentored teams
      const detailedEventTeams: DetailedProject[] = allMentoredTeams.map((t: any) => ({
        id: t.id,
        eventId: t.event_id || t.Event?.id,
        isEventTeam: true,
        projectTitle: t.Challenge?.title || t.name || "Event Hackathon Team",
        Teamname: t.name || "Hackathon Team",
        projectCategory: t.Event?.name || "Hackathon Track",
        memberCount: Array.isArray(t.TeamMembers) ? t.TeamMembers.length : (t.member_count || 1),
        userRole: "Faculty Advisor / Mentor",
        progress: t.status === "approved" ? 75 : 40,
        members: t.TeamMembers || [],
        overdueTasks: 0,
        totalTasks: 0,
        riskLevel: "Low" as const,
        csfAchievement: 50,
        lastActivity: `Event: ${t.Event?.name || 'Hackathon'}`,
      }));

      setProjects([...detailedEventTeams, ...detailedPIS]);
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
    refreshProjects: fetchProjectsData,
  };
};
