import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProjectById } from '@/services/pis.service';

import ProjectLeaderDashboard from '@/pages/ProjectLeader/Dashboard/index';
import ProjectMemberDashboard from '@/pages/ProjectMember/Dashboard/index';
import ProjectMentorDashboard from '@/pages/FunctionalMentor/functionalMentorDashboard';

// Define props interfaces for each dashboard component
interface ProjectLeaderDashboardProps {
  isCoLeader: boolean;
  projectId: string;
}

interface ProjectMemberDashboardProps {
  projectId: string;
}

interface ProjectMentorDashboardProps {
  projectId: string;
}

const ProjectDashboard: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>('member');

  useEffect(() => {
    if (!projectId) return;

    const fetchProject = async () => {
      try {
        setIsLoading(true);

        const res = await getProjectById(projectId);
        const { role } = res.data;

        // API sends role in uppercase
        setUserRole(role?.projectRole?.toLowerCase());

      } catch (err: unknown) {
        const error = err as { response?: { status: number } };

        if (error.response?.status === 403) {
          navigate('/unauthorized');
        } else if (error.response?.status === 404) {
          navigate('/not-found');
        } else {
          console.error('Failed to load project', err);
          navigate('/');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [projectId, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B4513] mx-auto"></div>
          <p className="mt-4 text-[#8B4513]">Loading project dashboard...</p>
        </div>
      </div>
    );
  }

  if (!projectId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#B22222] text-lg">No project ID provided</p>
          <button 
            onClick={() => navigate('/')}
            className="mt-4 px-4 py-2 bg-[#8B4513] text-white rounded-lg hover:bg-[#D2691E]"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // Cast the components to accept the defined props
  const LeaderDashboard = ProjectLeaderDashboard as React.FC<ProjectLeaderDashboardProps>;
  const MemberDashboard = ProjectMemberDashboard as React.FC<ProjectMemberDashboardProps>;
  const MentorDashboard = ProjectMentorDashboard as React.FC<ProjectMentorDashboardProps>;

  switch (userRole) {
    case 'leader':
      return <LeaderDashboard isCoLeader={false} projectId={projectId} />;

    case 'co_leader':
      return <LeaderDashboard isCoLeader={true} projectId={projectId} />;

    case 'mentor':
      return <MentorDashboard projectId={projectId} />;

    case 'member':
    default:
      return <MemberDashboard projectId={projectId} />;
  }
};

export default ProjectDashboard;