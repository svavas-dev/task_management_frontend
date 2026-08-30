import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { StudentProfileService } from '@/services/studentProfile.service';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import {
  ArrowLeft, Target, Users, Check,
  FileText, Award, BookOpen, Layers
} from 'lucide-react';

export const ProblemStatementDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId, psId } = useParams<{ eventId: string; psId: string }>();

  const [challenge, setChallenge] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchDetail();
  }, [eventId, psId]);

  const fetchDetail = async () => {
    if (!eventId || !psId) return;
    setLoading(true);
    try {
      const all = await StudentProfileService.getProblemStatements(eventId);
      const matched = (all || []).find((p: any) => String(p.id) === String(psId));
      if (matched) {
        setChallenge(matched);
      } else {
        toast.error('Problem statement not found');
      }
    } catch (err) {
      console.error('Failed to load challenge detail:', err);
      toast.error('Failed to load challenge details');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPS = () => {
    if (!challenge) return;
    try {
      sessionStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(challenge));
    } catch (e) {
      console.warn(e);
    }
    toast.success(`Selected "${challenge.title || challenge.name || 'Problem Statement'}"!`);
    navigate(`/events/${eventId}/create-team?selectedPsId=${challenge.id}`);
  };

  if (loading) {
    return (
      <Layout>
        <div className="w-full min-h-screen bg-[#FAF6F0] flex items-center justify-center p-8">
          <div className="p-8 rounded-3xl bg-white border border-[#D8CFBC] text-center space-y-3 shadow-xl max-w-sm w-full">
            <div className="w-12 h-12 rounded-full border-4 border-[#1B4332] border-t-transparent animate-spin mx-auto" />
            <h4 className="text-sm font-black text-[#1B4332] uppercase tracking-wider">Loading Challenge Details</h4>
            <p className="text-xs text-stone-500 font-medium">Fetching verified problem statement information...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!challenge) {
    return (
      <Layout>
        <div className="w-full min-h-screen bg-[#FAF6F0] flex items-center justify-center p-8">
          <div className="p-8 rounded-3xl bg-white border border-[#D8CFBC] text-center space-y-4 shadow-xl max-w-md w-full">
            <Target className="w-12 h-12 text-[#8B5A2B] mx-auto" />
            <h3 className="text-base font-black text-stone-800">Problem Statement Not Found</h3>
            <p className="text-xs text-stone-500 font-medium">
              The requested problem statement may have been updated or removed.
            </p>
            <button
              type="button"
              onClick={() => navigate(`/events/${eventId}/problem-statements/select`)}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black uppercase tracking-wider shadow-xs hover:bg-[#2D6A4F] cursor-pointer"
            >
              Back to Catalog
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FBF9F5] text-stone-900 font-sans pb-24">
        
        {/* ══════════ TOP HEADER BAR ══════════ */}
        <div className="w-full bg-white border-b border-[#D8CFBC] sticky top-0 z-30 shadow-2xs">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(`/events/${eventId}/problem-statements/select`)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-xs font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Selection Catalog</span>
            </button>

            <button
              type="button"
              onClick={handleSelectPS}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Select This Problem Statement</span>
            </button>
          </div>
        </div>

        {/* ══════════ MAIN CONTENT ══════════ */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
          
          {/* Header Card */}
          <div className="bg-white border border-[#D8CFBC] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono font-black text-sm text-[#1B4332] bg-[#E2ECE9] px-3 py-1 rounded-lg border border-[#1B4332]/20">
                {challenge.ps_id || challenge.code || 'CHALLENGE'}
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-[#8B5A2B]">
                {challenge.domain || challenge.category || 'General Track'}
              </span>
              <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-900 uppercase">
                ● Published & Verified
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight break-words [overflow-wrap:anywhere]">
              {challenge.title || challenge.name}
            </h1>

            {/* Quota Strip */}
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#D8CFBC]/60 text-xs font-bold text-stone-600">
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#8B5A2B]" />
                <span>Max Teams: <strong className="text-stone-900">{challenge.max_teams || 'Open Capacity'}</strong></span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#1B4332]" />
                <span>Allowed Submissions: <strong className="text-stone-900">{challenge.allowed_submissions_per_team || 1} per Team</strong></span>
              </div>
            </div>
          </div>

          {/* Description & Detailed Dossier */}
          <div className="bg-white border border-[#D8CFBC] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-[#D8CFBC]/60 pb-3">
                <BookOpen className="w-5 h-5 text-[#1B4332]" />
                <h2 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                  Challenge Problem Statement & Context
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-stone-700 font-medium leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                {challenge.description || 'No detailed description provided.'}
              </p>
            </div>

            {challenge.background && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[#D8CFBC]/60 pb-3">
                  <Layers className="w-5 h-5 text-[#8B5A2B]" />
                  <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                    Background & Operational Scope
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-stone-700 font-medium leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {challenge.background}
                </p>
              </div>
            )}

            {challenge.expected_solution && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[#D8CFBC]/60 pb-3">
                  <Award className="w-5 h-5 text-[#1B4332]" />
                  <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                    Expected Outcomes & Deliverables
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-stone-700 font-medium leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {challenge.expected_solution}
                </p>
              </div>
            )}
          </div>

          {/* Action Banner */}
          <div className="p-6 rounded-3xl bg-[#E2ECE9] border-2 border-[#1B4332] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="text-base font-black text-[#1B4332]">
                Ready to build for this challenge?
              </h3>
              <p className="text-xs text-stone-600 font-medium">
                Lock this problem statement as your team's objective and proceed with team initialization.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSelectPS}
              className="px-6 py-3.5 rounded-2xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0 flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Select This Problem Statement</span>
            </button>
          </div>

        </div>

      </div>
    </Layout>
  );
};

export default ProblemStatementDetailPage;
