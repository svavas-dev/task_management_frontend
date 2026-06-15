// @/Dashboards/ProjectDashboard/projectDashboard.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProjectById } from '@/services/pis.service';
import { getMyProfile } from '@/services/auth.service';

import ProjectLeaderDashboard from '@/pages/ProjectLeader/Dashboard/index';
import ProjectMemberDashboard from '@/pages/ProjectMember/Dashboard/index';
import ProjectMentorDashboard from '@/pages/FunctionalMentor/index';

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
  const [showCompleteProfileModal, setShowCompleteProfileModal] = useState(false);

  useEffect(() => {
    if (!projectId) return;

    const fetchProject = async () => {
      try {
        setIsLoading(true);

        const res = await getProjectById(projectId);
        const { role } = res.data;
        
        let normalizedRole = 'member';
        const projectCategory = role?.category?.toUpperCase().trim();
        const projectRole = role?.projectRole?.toLowerCase().trim();
        
        if (projectCategory === "MENTORSHIP_AND_ADVISORY" || role?.role?.toLowerCase().includes("mentor") || role?.role?.toLowerCase().includes("advisor")) {
          normalizedRole = 'mentor';
        } else if (projectRole === 'leader' || projectRole === 'co_leader') {
          normalizedRole = projectRole;
        }
        setUserRole(normalizedRole);

        if (normalizedRole === 'mentor') {
          try {
            const profileRes = await getMyProfile();
            const isComplete = !!(
              profileRes &&
              profileRes.Firstname &&
              profileRes.lastname &&
              profileRes.username &&
              profileRes.country &&
              profileRes.pincode &&
              profileRes.institute &&
              profileRes.course
            );
            if (!isComplete) {
              setShowCompleteProfileModal(true);
            }
          } catch (profileErr) {
            console.error("Failed to check profile completeness in dashboard:", profileErr);
          }
        }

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

  if (showCompleteProfileModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 select-none">
        <div 
          className="w-full max-w-md p-6 rounded-2xl shadow-xl border text-center relative overflow-hidden animate-in fade-in duration-200"
          style={{ backgroundColor: '#FDF6E9', borderColor: 'rgba(139, 105, 73, 0.2)' }}
        >
          {/* Subtle decoration */}
          <div className="absolute -top-12 -right-12 w-24 h-24 bg-[#C66B3D]/10 rounded-full blur-xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-[#8B5A2B]/10 rounded-full blur-xl pointer-events-none" />

          {/* Icon */}
          <div className="w-16 h-16 mx-auto mb-4 bg-[#C66B3D]/10 rounded-full flex items-center justify-center">
            <svg 
              className="w-8 h-8 text-[#C66B3D]" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>

          <h3 className="text-xl font-bold uppercase tracking-tight mb-2" style={{ color: '#2C1810' }}>
            Complete Your Profile
          </h3>
          
          <p className="text-sm leading-relaxed mb-6" style={{ color: '#5A5046' }}>
            Before you can view or participate in this project dashboard, you must complete your Mentor/Advisor profile details.
          </p>

          <button
            onClick={() => navigate(`/profile?view=mentor`)}
            className="w-full py-3 rounded-xl font-bold transition-all shadow-md active:scale-95"
            style={{ backgroundColor: '#2C1810', color: '#FDF6E9' }}
          >
            Go to Profile
          </button>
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