import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';

export const TeamDashboardPage: React.FC = () => {
  const { eventId } = useParams<{ eventId?: string }>();
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="w-full min-h-[85vh] bg-[#FAF8F5] text-stone-900 p-6 sm:p-10 flex flex-col items-center justify-center">
        <div className="max-w-md w-full p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E2ECE9] text-[#1B4332] flex items-center justify-center mx-auto border border-[#1B4332]/20 shadow-2xs">
            <LayoutDashboard className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-black text-stone-900">
              Team Workspace Dashboard
            </h1>
            <p className="text-xs text-stone-600 font-medium leading-relaxed">
              Your team onboarding requirements are fully satisfied. The main project workspace, sprints, and task management console will be available here.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate(eventId ? `/events/${eventId}/team-settings` : '/participant-dashboard')}
              className="px-4 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-xs font-black text-[#1B4332] transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Team Settings</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TeamDashboardPage;
