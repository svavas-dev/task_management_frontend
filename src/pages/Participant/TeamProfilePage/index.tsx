import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { EventService } from '@/services/event.service';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import {
  ArrowLeft, Users, Target,
  Send, UserCheck, CheckCircle2, Briefcase, Plus, X
} from 'lucide-react';

export const TeamProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId, teamId } = useParams<{ eventId: string; teamId: string }>();
  const auth = useAuth();
  const user: any = auth.user;

  const [teamProfile, setTeamProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Application Form State
  const [applicantName, setApplicantName] = useState<string>('');
  const [applicantEmail, setApplicantEmail] = useState<string>('');
  const [roleTitle, setRoleTitle] = useState<string>('General Contributor');
  const [skillInput, setSkillInput] = useState<string>('');
  const [skillsList, setSkillsList] = useState<string[]>([]);
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [appliedSuccess, setAppliedSuccess] = useState<boolean>(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [hasRequestedMentorship, setHasRequestedMentorship] = useState<boolean>(false);
  const [isRequestingMentorship, setIsRequestingMentorship] = useState<boolean>(false);

  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (user) {
      if (user.display_name || user.name) {
        setApplicantName(user.display_name || user.name);
      }
      if (user.email) {
        setApplicantEmail(user.email);
      }
      if (Array.isArray(user.skills) && user.skills.length > 0) {
        setSkillsList(user.skills);
      }
    }
  }, [user]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!eventId || !teamId) return;
      setLoading(true);
      try {
        const [data, details] = await Promise.all([
          EventService.getTeamPublicProfile(eventId, teamId).catch(() => null),
          EventService.getTeamDetails(teamId).catch(() => null),
        ]);

        const raw = data || details;
        if (!raw) {
          setTeamProfile(null);
          return;
        }

        const resolvedPs =
          data?.challenge ||
          details?.challenge ||
          details?.Challenge ||
          details?.problem_statement ||
          (data?.project_title || details?.project_title
            ? {
                title: data?.project_title || details?.project_title,
                description: data?.project_description || details?.project_description || '',
                domain: 'General Engineering',
                track: 'General Track',
                ps_id: data?.challenge_id || details?.challenge_id || details?.ps_id || 'PS-LOCKED',
                submitting_entity: 'Event Hackathon',
              }
            : null);

        const merged = {
          ...details,
          ...data,
          challenge: resolvedPs,
          open_vacancies: (data?.open_vacancies && data.open_vacancies.length > 0)
            ? data.open_vacancies
            : (details?.open_vacancies || []),
          meta_data: data?.meta_data || details?.meta_data || null,
        };

        setTeamProfile(merged);

        // Pre-select role if specified in URL query param ?role=... or fallback to first vacancy
        const urlRole = searchParams.get('role');
        if (urlRole) {
          setRoleTitle(decodeURIComponent(urlRole));
        } else if (merged?.open_vacancies && merged.open_vacancies.length > 0) {
          setRoleTitle(merged.open_vacancies[0].role_title);
        }

        // Check if current user has already applied to this team
        const rawApps = Array.isArray(merged.meta_data?.applications) 
          ? merged.meta_data.applications 
          : (Array.isArray(details?.meta_data?.applications) 
              ? details.meta_data.applications 
              : (Array.isArray(data?.meta_data?.applications) ? data.meta_data.applications : []));

        if (user && rawApps.length > 0) {
          const userEmail = (user.email || '').toLowerCase().trim();
          const userId = user.id;
          const myApp = rawApps.find((a: any) => 
            (userEmail && (a.applicant_email || a.email || '').toLowerCase().trim() === userEmail) ||
            (userId && a.iam_user_id === userId)
          );
          if (myApp) {
            setAppliedSuccess(true);
            setSubmittedAppId(myApp.id || `APP-${Math.floor(100000 + Math.random() * 900000)}`);
          }
        }
      } catch (err) {
        console.error('Failed to load team profile:', err);
        toast.error('Failed to load team profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [eventId, teamId, user, searchParams]);

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skillsList.includes(trimmed)) {
      setSkillsList([...skillsList, trimmed]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkillsList(skillsList.filter(s => s !== skillToRemove));
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !applicantEmail.trim() || !message.trim()) {
      toast.error('Please complete all required fields.');
      return;
    }
    if (!eventId || !teamId) return;

    setIsSubmitting(true);
    try {
      const payload = {
        applicant_name: applicantName.trim(),
        applicant_email: applicantEmail.trim(),
        role_title: roleTitle,
        skills: skillsList,
        message: message.trim(),
      };

      const res = await EventService.submitTeamApplication(eventId, teamId, payload);
      setAppliedSuccess(true);
      const newAppId = res?.application?.id || `APP-${Math.floor(100000 + Math.random() * 900000)}`;
      setSubmittedAppId(newAppId);

      // Immediately reflect application in local state so UI is reactive
      if (res?.application) {
        setTeamProfile((prev: any) => {
          if (!prev) return prev;
          const currentMeta = prev.meta_data || {};
          const currentApps = Array.isArray(currentMeta.applications) ? [...currentMeta.applications] : [];
          return {
            ...prev,
            meta_data: {
              ...currentMeta,
              applications: [res.application, ...currentApps]
            }
          };
        });
      }

      toast.success('Your application has been delivered to the Team Leader!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="w-full min-h-screen bg-[#FAF6F0] flex items-center justify-center p-8">
          <div className="p-8 rounded-3xl bg-white border border-[#D8CFBC] text-center space-y-3 shadow-xl max-w-sm w-full">
            <div className="w-12 h-12 rounded-full border-4 border-[#1B4332] border-t-transparent animate-spin mx-auto" />
            <h4 className="text-sm font-black text-[#1B4332] uppercase tracking-wider">Loading Team Profile</h4>
            <p className="text-xs text-stone-500 font-medium">Fetching verified team details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!teamProfile) {
    return (
      <Layout>
        <div className="w-full min-h-screen bg-[#FAF6F0] flex items-center justify-center p-8">
          <div className="p-8 rounded-3xl bg-white border border-[#D8CFBC] text-center space-y-4 shadow-xl max-w-md w-full">
            <Users className="w-12 h-12 text-[#8B5A2B] mx-auto" />
            <h3 className="text-base font-black text-stone-800">Team Profile Not Found</h3>
            <p className="text-xs text-stone-500 font-medium">
              This team may have been disbanded, renamed, or is unavailable in this event.
            </p>
            <button
              type="button"
              onClick={() => navigate(eventId ? `/events/${eventId}/join-team` : '/participant-dashboard')}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black uppercase tracking-wider shadow-xs hover:bg-[#2D6A4F] transition-all cursor-pointer"
            >
              Back to Recruitment Feed
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const team = teamProfile;
  const challenge =
    team?.challenge ||
    team?.Challenge ||
    team?.problem_statement ||
    (team?.project_title
      ? {
          title: team.project_title,
          description: team.project_description || '',
          domain: 'General Engineering',
          track: 'General Track',
          ps_id: team.challenge_id || team.ps_id || 'PS-LOCKED',
          submitting_entity: 'Event Hackathon',
        }
      : null);
  const vacancies = team?.open_vacancies || [];
  const isMentor = Boolean(
    user?.role === 'FACULTY' || 
    user?.role === 'faculty' || 
    user?.role === 'mentor' || 
    user?.role === 'MENTOR' || 
    user?.role === 'faculty_coordinator' ||
    user?.mentor_type
  );

  const handleMentorRequest = async () => {
    if (!team?.id) return;
    setIsRequestingMentorship(true);
    try {
      await EventService.requestToMentorTeam(team.id);
      setHasRequestedMentorship(true);
      toast.success('Mentorship request dispatched to Team Leader!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to send mentorship request');
    } finally {
      setIsRequestingMentorship(false);
    }
  };

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FAF6F0] text-stone-900 font-sans pb-16">
        
        {/* ══════════ TOP HEADER BAR ══════════ */}
        <div className="w-full bg-white border-b border-[#D8CFBC] sticky top-0 z-30 shadow-2xs">
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 py-3.5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-xs font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2ECE9] text-[#1B4332] text-[10px] font-black uppercase tracking-wider border border-[#1B4332]/20">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1B4332]" />
                Official Team Profile
              </span>
            </div>
          </div>
        </div>

        {/* ══════════ MAIN CONTENT CONTAINER (FULL VIEWPORT) ══════════ */}
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 space-y-6">
          
          {/* ══════════ 1. TEAM HERO HEADER CARD ══════════ */}
          <div className="bg-white border border-[#D8CFBC] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-5 min-w-0 flex-1">
              <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-3xl bg-[#1B4332] text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-xs uppercase tracking-wider">
                {team.name ? team.name.slice(0, 2) : 'TM'}
              </div>

              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#FAF6F0] border border-[#D8CFBC] font-mono font-black text-xs text-[#1B4332]">
                    CODE: {team.invite_code}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-bold text-[10px] uppercase">
                    Recruitment Active
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight break-words [overflow-wrap:anywhere]">
                  {team.name}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-stone-500 pt-0.5">
                  <span>Leader: <span className="text-[#8B5A2B] font-black">{team.leader?.name || 'Team Leader'}</span></span>
                  <span>•</span>
                  <span>Roster: <span className="text-[#1B4332] font-black">{team.member_count || (team.members ? team.members.length : 1)} Members</span></span>
                  {team.created_at && (
                    <>
                      <span>•</span>
                      <span>Formed: <span className="text-stone-800 font-bold">{new Date(team.created_at).toLocaleDateString()}</span></span>
                    </>
                  )}
                </div>

                {team.aim_scope && (
                  <p className="text-xs text-stone-600 font-medium pt-1 leading-relaxed max-w-2xl break-words [overflow-wrap:anywhere]">
                    {team.aim_scope}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Skills Badges */}
            {Array.isArray(team.skills_required) && team.skills_required.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] space-y-2 shrink-0 md:max-w-xs w-full">
                <span className="text-[10px] font-black uppercase text-[#8B5A2B] tracking-wider block">
                  TARGET TECH STACK
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {team.skills_required.map((skill: string, i: number) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-white border border-[#D8CFBC] text-[10px] font-black text-[#1B4332]">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ══════════ 2. TWO-COLUMN LAYOUT: TEAM DETAILS & APPLICATION FORM ══════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* ──────── LEFT COLUMN: TEAM DOSSIER (8 COLS) ──────── */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Problem Statement Card */}
              <div className="bg-white border border-[#D8CFBC] rounded-3xl p-6 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-[#D8CFBC]/60 pb-3">
                  <Target className="w-5 h-5 text-[#8B5A2B]" />
                  <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                    Selected Problem Statement
                  </h3>
                </div>

                {challenge ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs text-[#1B4332] bg-[#E2ECE9] px-2 py-0.5 rounded border border-[#1B4332]/20">
                        {challenge.ps_id || 'CHALLENGE'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-[#D8CFBC] text-[10px] font-bold text-[#8B5A2B]">
                        {challenge.domain || challenge.category || 'General'}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-stone-900 break-words [overflow-wrap:anywhere]">
                      {challenge.title || challenge.name}
                    </h4>
                    <p className="text-xs text-stone-600 font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
                      {challenge.description || 'No extended challenge description provided.'}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] text-center text-xs text-stone-500 font-medium">
                    The team has not locked a specific problem statement yet.
                  </div>
                )}
              </div>

              {/* Open Vacancies Spotlight */}
              {vacancies.length > 0 && (
                <div className="bg-white border border-[#D8CFBC] rounded-3xl p-6 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-[#D8CFBC]/60 pb-3">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-[#1B4332]" />
                      <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                        Open Spots on this Team
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase">
                      {vacancies.length} Role(s) Available
                    </span>
                  </div>

                  <div className="space-y-3">
                    {vacancies.map((v: any, index: number) => {
                      const isSelected = roleTitle === v.role_title;
                      return (
                        <div
                          key={v.id || index}
                          onClick={() => {
                            setRoleTitle(v.role_title);
                            if (Array.isArray(v.required_skills) && v.required_skills.length > 0) {
                              setSkillsList((prev) => Array.from(new Set([...prev, ...v.required_skills])));
                            }
                            const formEl = document.getElementById('application-form-desk');
                            if (formEl) {
                              formEl.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                          className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                            isSelected
                              ? 'bg-[#E2ECE9] border-[#1B4332] shadow-sm ring-2 ring-[#1B4332]/20'
                              : 'bg-[#FAF6F0] border-[#D8CFBC] hover:border-[#1B4332] hover:bg-[#F4EFE6]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-black text-stone-900 uppercase">
                              {v.role_title}
                            </h4>
                            <span className="text-[10px] font-black uppercase text-[#1B4332] bg-white border border-[#1B4332]/30 px-2 py-0.5 rounded">
                              {isSelected ? '✓ SELECTED' : '● CLICK TO APPLY'}
                            </span>
                          </div>
                          {v.required_skills && v.required_skills.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {v.required_skills.map((s: string, idx: number) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-white border border-[#D8CFBC] text-[9px] font-bold text-stone-700">
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                          {v.eligibility && (
                            <p className="text-[11px] text-stone-500 font-medium">
                              Eligibility: {v.eligibility}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Team Roster */}
              <div className="bg-white border border-[#D8CFBC] rounded-3xl p-6 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-[#D8CFBC]/60 pb-3">
                  <UserCheck className="w-5 h-5 text-[#8B5A2B]" />
                  <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                    Current Team Roster
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(team.members || []).map((m: any, index: number) => (
                    <div key={m.id || index} className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-stone-900 truncate">{m.name}</span>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${m.role === 'leader' || m.role === 'TEAM_LEADER' ? 'bg-[#1B4332] text-white' : 'bg-white text-stone-600 border border-[#D8CFBC]'}`}>
                          {m.role}
                        </span>
                      </div>
                      {m.department && (
                        <p className="text-[10px] text-stone-500 font-medium truncate">{m.department}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* ──────── RIGHT COLUMN: CANDIDATE APPLICATION / MENTORSHIP DESK (4 COLS) ──────── */}
            <div id="application-form-desk" className="lg:col-span-4 bg-white border-2 border-[#1B4332] rounded-3xl p-6 sm:p-7 shadow-lg space-y-5 sticky top-20">
              
              {isMentor ? (
                <div className="space-y-4">
                  <div className="border-b border-[#D8CFBC]/60 pb-3 space-y-1">
                    <span className="text-[10px] font-black uppercase text-[#1B4332] tracking-wider block">
                      FACULTY ADVISORY DESK
                    </span>
                    <h3 className="text-lg font-black text-stone-900">
                      Mentor This Project Team
                    </h3>
                    <p className="text-xs text-stone-500 font-medium">
                      Submit an official mentorship application to advise this student engineering team throughout the event.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-600">Target Track:</span>
                      <strong className="text-stone-900">{challenge?.domain || challenge?.track || 'General Engineering'}</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-600">Leader Name:</span>
                      <strong className="text-stone-900">{team.leader?.name || 'Student Leader'}</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-600">Formation Date:</span>
                      <strong className="text-stone-900">{team.created_at ? new Date(team.created_at).toLocaleDateString() : 'Active Phase'}</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-600">Invite Code:</span>
                      <span className="font-mono font-bold text-stone-900">{team.invite_code}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={hasRequestedMentorship || isRequestingMentorship}
                    onClick={handleMentorRequest}
                    className={`w-full py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2 ${
                      hasRequestedMentorship
                        ? 'bg-amber-100 text-amber-900 border border-amber-300 cursor-default'
                        : 'bg-[#1B4332] hover:bg-[#123124] text-white'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-emerald-300" />
                    <span>
                      {hasRequestedMentorship ? 'Mentorship Request Sent' : isRequestingMentorship ? 'Sending...' : 'Apply as Faculty Mentor'}
                    </span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="border-b border-[#D8CFBC]/60 pb-3 space-y-1">
                    <span className="text-[10px] font-black uppercase text-[#8B5A2B] tracking-wider block">
                      APPLY FOR OPEN SPOT
                    </span>
                    <h3 className="text-lg font-black text-[#1B4332]">
                      Join {team.name}
                    </h3>
                    <p className="text-xs text-stone-500 font-medium">
                      Submit your candidate pitch directly to the Team Leader for review.
                    </p>
                  </div>

                  {appliedSuccess ? (
                    <div className="p-6 rounded-2xl bg-[#E2ECE9] border-2 border-[#2D6A4F] text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-[#1B4332] text-white flex items-center justify-center mx-auto shadow-xs">
                        <CheckCircle2 className="w-6 h-6 stroke-[3]" />
                      </div>
                      <h4 className="text-sm font-black text-[#1B4332]">Application Delivered!</h4>
                      <p className="text-xs text-stone-600 font-medium leading-relaxed">
                        Your candidate profile and pitch <span className="font-mono font-black text-[#1B4332]">{submittedAppId}</span> has been dispatched to Team Leader <span className="font-bold text-stone-900">{team.leader?.name}</span>.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#1B4332] text-white text-xs font-black uppercase tracking-wider shadow-xs hover:bg-[#2D6A4F] cursor-pointer"
                      >
                        Back to Projects
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitApplication} className="space-y-4">
                  
                  {/* Candidate Name */}
                  <div>
                    <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-bold text-stone-800 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                      required
                    />
                  </div>

                  {/* Candidate Email */}
                  <div>
                    <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider mb-1">
                      Institutional Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="student@institution.edu"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-bold text-stone-800 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                      required
                    />
                  </div>

                  {/* Target Role */}
                  <div>
                    <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider mb-1">
                      Role Applying For
                    </label>
                    {vacancies.length > 0 ? (
                      <select
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-bold text-stone-800 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                      >
                        {vacancies.map((v: any, idx: number) => (
                          <option key={idx} value={v.role_title}>
                            {v.role_title}
                          </option>
                        ))}
                        <option value="General Team Contributor">General Team Contributor</option>
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                        placeholder="E.g. Frontend Developer"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-bold text-stone-800 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                      />
                    )}
                  </div>

                  {/* Skills Tag Input */}
                  <div>
                    <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider mb-1">
                      Key Technical Skills
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill();
                          }
                        }}
                        placeholder="Type skill & press Enter (e.g. React)"
                        className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-medium text-stone-800 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="px-3 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black hover:bg-[#2D6A4F] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {skillsList.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {skillsList.map((skill, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E2ECE9] border border-[#1B4332]/20 text-[10px] font-black text-[#1B4332]"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill)}
                              className="hover:text-red-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Descriptive Message / Pitch */}
                  <div>
                    <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider mb-1">
                      Candidate Pitch & Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Why do you want to join this team and what skills/experience will you contribute?"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-medium text-stone-800 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none resize-none leading-relaxed"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Dispatching Application...' : 'Send Application to Leader'}</span>
                  </button>

                </form>
              )}
            </>
          )}

        </div>

          </div>

        </div>

      </div>
    </Layout>
  );
};

export default TeamProfilePage;
