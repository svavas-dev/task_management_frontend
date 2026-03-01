import { useState, useEffect } from "react";
import { getallprojectmembers, getUserRoleInProject } from "@/services/pis.service";
import { getProjectProgress } from "@/services/tms.service";
import { Member } from "@/pages/User/MyProjects/types";

export const useProjectData = (projects: any[]) => {
  const [projectProgress, setProjectProgress] = useState<Record<string, number>>({});
  const [projectMembers, setProjectMembers] = useState<Record<string, Member[]>>({});
  const [userRole, setUserRole] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, { progress: boolean; members: boolean; role: boolean }>>({});

  const currentUserId = localStorage.getItem('userId') || 'current-user';

  useEffect(() => {
    const fetchProjectData = async () => {
      for (const project of projects) {
        // Fetch progress
        try {
          setLoading(prev => ({ 
            ...prev, 
            [project.id]: { ...prev[project.id], progress: true } 
          }));
          const progressRes = await getProjectProgress(project.id);
          setProjectProgress(prev => ({ 
            ...prev, 
            [project.id]: progressRes.data?.overallProgress || 0 
          }));
        } catch (error) {
          console.error(`Failed to fetch progress for project ${project.id}:`, error);
          setProjectProgress(prev => ({ ...prev, [project.id]: 0 }));
        } finally {
          setLoading(prev => ({ 
            ...prev, 
            [project.id]: { ...prev[project.id], progress: false } 
          }));
        }

        // Fetch members
        try {
          setLoading(prev => ({ 
            ...prev, 
            [project.id]: { ...prev[project.id], members: true } 
          }));
          const members = await getallprojectmembers(project.id);
          setProjectMembers(prev => ({ ...prev, [project.id]: members }));
        } catch (error) {
          console.error(`Failed to fetch members for project ${project.id}:`, error);
          setProjectMembers(prev => ({ ...prev, [project.id]: [] }));
        } finally {
          setLoading(prev => ({ 
            ...prev, 
            [project.id]: { ...prev[project.id], members: false } 
          }));
        }

        // Fetch user role in project
        try {
          setLoading(prev => ({ 
            ...prev, 
            [project.id]: { ...prev[project.id], role: true } 
          }));
          const roleRes = await getUserRoleInProject(project.id);
          const role = roleRes.role;
          setUserRole(prev => ({ ...prev, [project.id]: role }));
        } catch (error) {
          console.error(`Failed to fetch user role for project ${project.id}:`, error);
          setUserRole(prev => ({ ...prev, [project.id]: 'Member' }));
        } finally {
          setLoading(prev => ({ 
            ...prev, 
            [project.id]: { ...prev[project.id], role: false } 
          }));
        }
      }
    };

    if (projects.length > 0) {
      fetchProjectData();
    }
  }, [projects, currentUserId]);

  return {
    projectProgress,
    projectMembers,
    userRole,
    loading
  };
};