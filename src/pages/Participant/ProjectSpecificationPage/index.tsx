import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '@/components/layout';
import { EventService } from '@/services/event.service';
import { toast, Toaster } from 'react-hot-toast';
import {
  ArrowLeft, ArrowRight, CheckCircle2, Save, Send,
  ShieldCheck, Plus, X, Users, Loader2, Check,
  Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WIZARD_STEPS = [
  { id: 1, label: 'Problem Scope', desc: 'Selected problem statement & guidelines' },
  { id: 2, label: 'Project Title', desc: 'Working title and official codename' },
  { id: 3, label: 'Architecture', desc: 'System blueprint & technical approach' },
  { id: 4, label: 'Tech Stack', desc: 'Dependencies, frameworks & libraries' },
  { id: 5, label: 'Team Roles', desc: 'Specialized roles & skill profiles' },
];

export const ProjectSpecificationPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId, projectId } = useParams<{ eventId: string; projectId: string }>();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [isAssigning, setIsAssigning] = useState<boolean>(false);
  const [isActivating, setIsActivating] = useState<boolean>(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Project Profile Form State
  const [projectProfile, setProjectProfile] = useState<{
    project_title: string;
    project_description: string;
    technical_stack: string[];
    required_roles: any[];
    responsibilities: string;
    project_profile_status: string;
    challenge: any | null;
  }>({
    project_title: '',
    project_description: '',
    technical_stack: [],
    required_roles: [],
    responsibilities: '',
    project_profile_status: 'draft',
    challenge: null,
  });

  const [newTechInput, setNewTechInput] = useState<string>('');
  const [isAddRoleModalOpen, setIsAddRoleModalOpen] = useState<boolean>(false);
  const [newRoleTitle, setNewRoleTitle] = useState<string>('');
  const [newRoleCount, setNewRoleCount] = useState<number>(1);
  const [newRoleDescription, setNewRoleDescription] = useState<string>('');

  const isInitialLoad = useRef<boolean>(true);
  const autoSaveTimeoutRef = useRef<any>(null);
  const formScrollRef = useRef<HTMLDivElement | null>(null);

  // Load project profile and team details
  useEffect(() => {
    if (!projectId) return;
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const [profileData, teamData] = await Promise.all([
          EventService.getProjectProfile(projectId).catch(() => null),
          EventService.getTeamDetails(projectId).catch(() => null),
        ]);

        const mergedChallenge =
          profileData?.challenge ||
          teamData?.Challenge ||
          teamData?.challenge ||
          (teamData?.project_title
            ? {
                title: teamData.project_title,
                description: teamData.project_description || '',
                track: 'General Track',
              }
            : null);

        const initialTitle =
          profileData?.project_title ||
          teamData?.project_title ||
          mergedChallenge?.title ||
          teamData?.name ||
          '';

        setProjectProfile({
          project_title: initialTitle,
          project_description:
            profileData?.project_description ||
            teamData?.project_description ||
            mergedChallenge?.description ||
            '',
          technical_stack: Array.isArray(profileData?.technical_stack)
            ? profileData.technical_stack
            : Array.isArray(teamData?.technical_stack)
            ? teamData.technical_stack
            : Array.isArray(teamData?.skills)
            ? teamData.skills
            : [],
          required_roles: Array.isArray(profileData?.required_roles)
            ? profileData.required_roles
            : Array.isArray(teamData?.required_roles)
            ? teamData.required_roles
            : [],
          responsibilities: profileData?.responsibilities || teamData?.responsibilities || '',
          project_profile_status: profileData?.project_profile_status || teamData?.project_profile_status || 'draft',
          challenge: mergedChallenge,
        });
      } catch (err) {
        console.error('Failed to load project profile:', err);
        toast.error('Failed to load project profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [projectId]);

  // Debounced Auto-Save on form change (after initial load)
  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }
    if (!projectId) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      try {
        setIsSavingDraft(true);
        await EventService.updateProjectProfile(projectId, {
          project_title: projectProfile.project_title,
          project_description: projectProfile.project_description,
          technical_stack: projectProfile.technical_stack,
          required_roles: projectProfile.required_roles,
          responsibilities: projectProfile.responsibilities,
        });
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch {
        // Silent auto-save failure
      } finally {
        setIsSavingDraft(false);
      }
    }, 2000);

    return () => {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    };
  }, [
    projectProfile.project_title,
    projectProfile.project_description,
    projectProfile.technical_stack,
    projectProfile.required_roles,
    projectProfile.responsibilities,
    projectId,
  ]);

  // Manual Save Draft
  const handleManualSaveDraft = async () => {
    if (!projectId) return;
    setIsSavingDraft(true);
    try {
      await EventService.updateProjectProfile(projectId, {
        project_title: projectProfile.project_title,
        project_description: projectProfile.project_description,
        technical_stack: projectProfile.technical_stack,
        required_roles: projectProfile.required_roles,
        responsibilities: projectProfile.responsibilities,
      });
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      toast.success('Project specification draft saved successfully!');
    } catch {
      toast.error('Failed to save project specification');
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Assign as Task to Team Leader
  const handleAssignToLeader = async () => {
    if (!projectId) return;
    setIsAssigning(true);
    try {
      await EventService.updateProjectProfile(projectId, {
        project_title: projectProfile.project_title,
        project_description: projectProfile.project_description,
        technical_stack: projectProfile.technical_stack,
        required_roles: projectProfile.required_roles,
      });
      const updated = await EventService.assignProjectProfileToLeader(projectId);
      setProjectProfile((prev) => ({
        ...prev,
        project_profile_status: updated?.project_profile_status || 'assigned_to_leader',
      }));
      toast.success('Specification assigned to Team Leader as an active task!');
    } catch {
      toast.error('Failed to assign specification to Team Leader');
    } finally {
      setIsAssigning(false);
    }
  };

  // Make Active
  const handleMakeActive = async () => {
    if (!projectId) return;
    setIsActivating(true);
    try {
      await EventService.updateProjectProfile(projectId, {
        project_title: projectProfile.project_title,
        project_description: projectProfile.project_description,
        technical_stack: projectProfile.technical_stack,
        required_roles: projectProfile.required_roles,
      });
      const updated = await EventService.activateProjectProfile(projectId);
      setProjectProfile((prev) => ({
        ...prev,
        project_profile_status: updated?.project_profile_status || 'active',
      }));
      toast.success('Project Profile & Specification is now Active!');
    } catch {
      toast.error('Failed to activate specification');
    } finally {
      setIsActivating(false);
    }
  };

  // Tech stack tag handlers
  const handleAddTechTag = (tagToAdd?: string) => {
    const trimmed = (tagToAdd || newTechInput).trim();
    if (!trimmed) return;
    if (!projectProfile.technical_stack.includes(trimmed)) {
      setProjectProfile((prev) => ({
        ...prev,
        technical_stack: [...prev.technical_stack, trimmed],
      }));
      toast.success(`Added "${trimmed}"`);
    }
    setNewTechInput('');
  };

  const handleRemoveTechTag = (tag: string) => {
    setProjectProfile((prev) => ({
      ...prev,
      technical_stack: prev.technical_stack.filter((t) => t !== tag),
    }));
  };

  // Role tag handlers
  const handleAddRole = () => {
    if (!newRoleTitle.trim()) {
      toast.error('Please enter a role title');
      return;
    }
    const newRole = {
      id: 'role_' + Date.now(),
      title: newRoleTitle.trim(),
      count: Math.max(1, newRoleCount),
      description: newRoleDescription.trim(),
    };
    setProjectProfile((prev) => ({
      ...prev,
      required_roles: [...prev.required_roles, newRole],
    }));
    setNewRoleTitle('');
    setNewRoleCount(1);
    setNewRoleDescription('');
    setIsAddRoleModalOpen(false);
    toast.success(`Added role: ${newRole.title}`);
  };

  const handleRemoveRole = (roleId: string) => {
    setProjectProfile((prev) => ({
      ...prev,
      required_roles: prev.required_roles.filter((r) => r.id !== roleId),
    }));
  };

  // Step Completion Logic
  const isStep1Done = Boolean(projectProfile.challenge?.title || projectProfile.project_title);
  const isStep2Done = Boolean(projectProfile.project_title.trim().length >= 3);
  const isStep3Done = Boolean(projectProfile.project_description.trim().length >= 10);
  const isStep4Done = projectProfile.technical_stack.length >= 1;
  const isStep5Done = projectProfile.required_roles.length >= 1;

  const isStepComplete = (stepNum: number) => {
    if (stepNum === 1) return isStep1Done;
    if (stepNum === 2) return isStep2Done;
    if (stepNum === 3) return isStep3Done;
    if (stepNum === 4) return isStep4Done;
    if (stepNum === 5) return isStep5Done;
    return false;
  };

  const completedCount = 
    (isStep1Done ? 1 : 0) + 
    (isStep2Done ? 1 : 0) + 
    (isStep3Done ? 1 : 0) + 
    (isStep4Done ? 1 : 0) + 
    (isStep5Done ? 1 : 0);
  const completionPct = Math.round((completedCount / WIZARD_STEPS.length) * 100);

  const status = projectProfile.project_profile_status || 'draft';
  const isCharterActive = status === 'active';
  const isAssignedLeader = status === 'assigned_to_leader';

  const backUrl = eventId && projectId
    ? `/events/${eventId}/projects/${projectId}`
    : eventId
    ? `/events/${eventId}`
    : '/participant-dashboard';

  const fieldLabelCls = "w-full md:w-56 shrink-0 text-xs font-black text-[#1B4332]/75 uppercase tracking-wider md:pt-3.5";
  const fieldInputCls = "w-full px-5 py-3.5 text-xs md:text-sm font-semibold rounded-2xl border border-[#B8A790]/40 bg-white focus:border-[#2D6A4F] focus:ring-2 focus:ring-[#2D6A4F]/10 outline-none transition-all text-gray-900 shadow-xs placeholder:text-gray-400";

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-[calc(100vh-112px)] p-4 sm:p-6 lg:p-8 select-none bg-[#FAF7F2]">
        
        {/* ═══════ TOP WORKSPACE BREADCRUMB ═══════ */}
        <div className="max-w-7xl mx-auto mb-4 flex items-center justify-between gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => navigate(backUrl)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-50 border border-[#D8CFBC] text-xs font-black text-stone-800 transition-all cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4 text-[#1B4332]" />
            <span>Back to Workspace</span>
          </button>

          <div className="flex items-center gap-3">
            {isSavingDraft ? (
              <span className="text-xs text-stone-500 font-bold flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-[#D8CFBC]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B4332]" />
                <span>Auto-saving draft...</span>
              </span>
            ) : lastSavedTime ? (
              <span className="text-xs text-stone-600 font-bold flex items-center gap-1 bg-white px-3 py-1.5 rounded-xl border border-[#D8CFBC]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Saved at {lastSavedTime}</span>
              </span>
            ) : null}

            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border shadow-2xs ${
                isCharterActive
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                  : isAssignedLeader
                  ? 'bg-blue-100 text-blue-900 border-blue-300'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
              }`}
            >
              {isCharterActive
                ? 'Active & Published'
                : isAssignedLeader
                ? 'Assigned to Team Leader'
                : 'Draft Mode'}
            </span>
          </div>
        </div>

        {/* ═══════ FIXED WIZARD CONTAINER (MATCHES EVENT CREATION LAYOUT) ═══════ */}
        <div className="max-w-7xl mx-auto rounded-3xl border border-[#B8A790]/50 shadow-xl overflow-hidden flex flex-col lg:flex-row bg-[#F5F0E9] min-h-[640px]">
          
          {/* ═══════ LEFT PANEL — STEPPER SIDEBAR ═══════ */}
          <div 
            className="w-full lg:w-[360px] xl:w-[380px] border-b lg:border-b-0 lg:border-r border-[#B8A790]/35 flex flex-col shrink-0 overflow-y-auto"
            style={{ background: 'linear-gradient(180deg, #BFB09C 0%, #B0A18E 100%)' }}
          >
            <div className="p-5 lg:p-6 flex-1 flex flex-col justify-between overflow-y-auto">
              <div>
                {/* Header */}
                <div className="mb-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#1B4332] mb-1">
                    PROJECT SPECIFICATION WIZARD
                  </h3>
                  <p className="text-[11px] text-[#1B4332]/75 font-semibold leading-relaxed">
                    Configure engineering parameters and blueprint for the student development team.
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B4332]/70">
                      PROGRESS
                    </span>
                    <span className="text-[11px] font-black text-[#2D6A4F]">
                      {completionPct}%
                    </span>
                  </div>
                  <div className="w-full bg-[#A39480] h-2 rounded-full overflow-hidden border border-[#B8A790]">
                    <motion.div
                      className="bg-[#2D6A4F] h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${completionPct}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                {/* Step List (Free Navigation) */}
                <div className="flex flex-col gap-2.5 sm:gap-3 relative">
                  {WIZARD_STEPS.map((step) => {
                    const stepNum = step.id;
                    const isActive = currentStep === stepNum;
                    const isDone = isStepComplete(stepNum);

                    return (
                      <motion.button
                        key={stepNum}
                        type="button"
                        onClick={() => setCurrentStep(stepNum)}
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl text-left transition-all duration-200 shadow-xs relative cursor-pointer ${
                          isActive
                            ? 'bg-[#E2ECE9] border-2 border-[#2D6A4F]'
                            : 'bg-white border border-[#B8A790]/40 hover:bg-gray-50'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-xs text-xs font-black ${
                            isActive
                              ? 'bg-[#1B4332] text-white ring-2 ring-[#2D6A4F]/30'
                              : isDone
                              ? 'bg-[#2D6A4F] text-white'
                              : 'bg-[#DFD4C4] text-[#1B4332]/50 border border-[#B8A790]'
                          }`}
                        >
                          {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : stepNum}
                        </div>

                        <div className="flex-1 min-w-0">
                          <span
                            className={`text-[9px] font-black uppercase tracking-wider block leading-none mb-1 ${
                              isActive ? 'text-[#1B4332]' : isDone ? 'text-[#2D6A4F]' : 'text-[#1B4332]/50'
                            }`}
                          >
                            STEP {stepNum} {isDone && <span className="ml-1.5 text-[8px] bg-emerald-100 text-emerald-900 px-1.5 py-0.5 rounded-full font-black">DONE</span>}
                          </span>
                          <p
                            className={`text-xs sm:text-[13px] font-black leading-snug ${
                              isActive ? 'text-[#1B4332]' : isDone ? 'text-[#2D6A4F]/90' : 'text-[#1B4332]/65'
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-[10px] text-gray-500 font-medium truncate mt-0.5">
                            {step.desc}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ═══════ RIGHT PANEL — DYNAMIC FORM WORKSPACE ═══════ */}
          <div className="flex-1 min-w-0 flex flex-col bg-[#F5F0E9] overflow-hidden">
            
            {/* Form Header Bar */}
            <div
              className="px-6 lg:px-10 py-4 border-b border-[#B8A790]/35 shrink-0 z-10 bg-[#F5F0E9] flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg, rgba(45,106,79,0.05), rgba(45,106,79,0.01))' }}
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#2D6A4F]">
                  STEP {currentStep} OF {WIZARD_STEPS.length}
                </p>
                <h2 className="text-lg sm:text-xl font-black text-[#1B4332] tracking-tight mt-0.5">
                  {WIZARD_STEPS[currentStep - 1].label}
                </h2>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#E2ECE9] border border-[#2D6A4F]/25 rounded-full text-[11px] font-black text-[#1B4332]">
                <span>Section {currentStep} of {WIZARD_STEPS.length}</span>
              </div>
            </div>

            {/* Scrollable Form Body */}
            <div ref={formScrollRef} className="flex-1 min-w-0 overflow-y-auto p-5 sm:p-6 lg:p-8">
              {loading ? (
                <div className="p-16 text-center bg-white rounded-3xl border border-[#D8CFBC] space-y-3 shadow-xs">
                  <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
                  <p className="text-xs font-bold text-gray-500">Loading project specification form...</p>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto space-y-6">
                  <AnimatePresence mode="wait">
                    
                    {/* ───────────────── STEP 1: PROBLEM SCOPE ───────────────── */}
                    {currentStep === 1 && (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#B8A790]/35 shadow-xs space-y-4">
                          <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-gray-100">
                            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                              <Target className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Problem Statement Dossier</span>
                            </span>
                            {projectProfile.challenge?.track && (
                              <span className="text-xs font-mono font-bold text-gray-500 bg-[#FAF7F2] px-3 py-1 rounded-xl border border-[#D8CFBC]">
                                Track: {projectProfile.challenge.track}
                              </span>
                            )}
                          </div>

                          <h3 className="text-lg sm:text-xl font-black text-[#1B4332]">
                            {projectProfile.challenge?.title ||
                              projectProfile.project_title ||
                              'Selected Problem Statement'}
                          </h3>

                          <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#D8CFBC]/70 text-xs sm:text-sm text-gray-800 leading-relaxed font-medium whitespace-pre-line shadow-2xs">
                            {projectProfile.challenge?.description ||
                              projectProfile.project_description ||
                              'The student team has registered with this challenge statement for the hackathon specification.'}
                          </div>

                          {projectProfile.challenge?.submitting_entity && (
                            <div className="pt-2 text-xs text-gray-600 font-medium flex items-center gap-2">
                              <span className="font-black text-[#1B4332]">Publishing Organization / Entity:</span>
                              <span className="font-bold text-gray-800">{projectProfile.challenge.submitting_entity}</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* ───────────────── STEP 2: PROJECT TITLE & CODENAME ───────────────── */}
                    {currentStep === 2 && (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#B8A790]/35 shadow-xs space-y-6">
                          <div>
                            <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wider mb-1">
                              Working Title & Official Identifier
                            </h4>
                            <p className="text-[11px] text-gray-500 font-semibold">
                              Specify the exact technical display title and codename for this engineering project.
                            </p>
                          </div>

                          <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-6">
                            <label className={fieldLabelCls}>PROJECT WORKING TITLE *</label>
                            <div className="flex-1 min-w-0">
                              <input
                                type="text"
                                value={projectProfile.project_title}
                                onChange={(e) =>
                                  setProjectProfile((prev) => ({ ...prev, project_title: e.target.value }))
                                }
                                placeholder="e.g. Multilingual Cooperative Governance & Legal Assistance System"
                                className={fieldInputCls}
                                required
                              />
                              <p className="text-[10px] text-gray-500 font-medium mt-1.5">
                                This title appears across the judging portal, leadership boards, and submission deliverables.
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* ───────────────── STEP 3: ARCHITECTURE & BLUEPRINT ───────────────── */}
                    {currentStep === 3 && (
                      <motion.div
                        key="step3"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#B8A790]/35 shadow-xs space-y-6">
                          <div>
                            <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wider mb-1">
                              Architectural Scope & Technical Blueprint
                            </h4>
                            <p className="text-[11px] text-gray-500 font-semibold">
                              Outline technical approaches, system architecture, API schemas, and engineering constraints.
                            </p>
                          </div>

                          <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-6">
                            <label className={fieldLabelCls}>TECHNICAL BLUEPRINT *</label>
                            <div className="flex-1 min-w-0">
                              <textarea
                                rows={7}
                                value={projectProfile.project_description}
                                onChange={(e) =>
                                  setProjectProfile((prev) => ({ ...prev, project_description: e.target.value }))
                                }
                                placeholder="Detail the microservices architecture, data ingestion pipelines, ML/AI model pipelines, security protocols, and operational deliverables..."
                                className={`${fieldInputCls} resize-none leading-relaxed font-medium`}
                                required
                              />
                              <p className="text-[10px] text-gray-500 font-medium mt-1.5">
                                Provide actionable architectural guidance for the student developer team to follow.
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-6">
                            <label className={fieldLabelCls}>ENGINEERING CONSTRAINTS</label>
                            <div className="flex-1 min-w-0">
                              <textarea
                                rows={3}
                                value={projectProfile.responsibilities}
                                onChange={(e) =>
                                  setProjectProfile((prev) => ({ ...prev, responsibilities: e.target.value }))
                                }
                                placeholder="e.g. Must run on open-source infrastructure; response latency under 200ms; strict data privacy compliance."
                                className={`${fieldInputCls} resize-none font-medium`}
                              />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* ───────────────── STEP 4: TECH STACK & DEPENDENCIES ───────────────── */}
                    {currentStep === 4 && (
                      <motion.div
                        key="step4"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#B8A790]/35 shadow-xs space-y-6">
                          <div>
                            <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wider mb-1">
                              Required Technology Stack & Dependencies ({projectProfile.technical_stack.length})
                            </h4>
                            <p className="text-[11px] text-gray-500 font-semibold">
                              Specify mandatory frameworks, databases, cloud engines, and libraries required for the project.
                            </p>
                          </div>

                          {/* Add Tech Input */}
                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              value={newTechInput}
                              onChange={(e) => setNewTechInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddTechTag();
                                }
                              }}
                              placeholder="Add framework or library (e.g. React, Node.js, PyTorch, PostgreSQL)..."
                              className={fieldInputCls}
                            />
                            <button
                              type="button"
                              onClick={() => handleAddTechTag()}
                              className="px-6 py-3.5 bg-[#1B4332] hover:bg-[#123023] text-white text-xs font-black uppercase rounded-2xl transition-all shrink-0 cursor-pointer shadow-xs"
                            >
                              Add
                            </button>
                          </div>

                          {/* Quick Suggestion Pills */}
                          <div>
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                              Quick Suggestions:
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {['React', 'TypeScript', 'Node.js', 'Python', 'FastAPI', 'PostgreSQL', 'Docker', 'TensorFlow', 'TailwindCSS', 'Redis'].map((sug) => (
                                <button
                                  key={sug}
                                  type="button"
                                  onClick={() => handleAddTechTag(sug)}
                                  className="px-3 py-1 rounded-xl text-xs font-bold bg-[#FAF7F2] hover:bg-[#E2ECE9] border border-[#D8CFBC] text-[#1B4332] transition-colors cursor-pointer"
                                >
                                  + {sug}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Active Tech Stack Tag List */}
                          <div className="pt-2">
                            <span className="text-xs font-black text-[#1B4332] uppercase tracking-wider block mb-2">
                              Active Dependencies:
                            </span>
                            <div className="flex flex-wrap gap-2.5 min-h-[50px] p-4 rounded-2xl bg-[#FAF7F2] border border-[#D8CFBC]">
                              {projectProfile.technical_stack.length > 0 ? (
                                projectProfile.technical_stack.map((tech) => (
                                  <span
                                    key={tech}
                                    className="px-3.5 py-1.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-bold text-gray-900 flex items-center gap-2 shadow-2xs"
                                  >
                                    <span>{tech}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveTechTag(tech)}
                                      className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer p-0.5"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-gray-400 font-medium italic">
                                  No technologies added yet. Type above or choose from suggestions.
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* ───────────────── STEP 5: TEAM ROLES & SKILL PROFILES ───────────────── */}
                    {currentStep === 5 && (
                      <motion.div
                        key="step5"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#B8A790]/35 shadow-xs space-y-6">
                          <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-gray-100">
                            <div>
                              <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wider mb-1">
                                Required Team Roles & Skill Profiles ({projectProfile.required_roles.length})
                              </h4>
                              <p className="text-[11px] text-gray-500 font-semibold">
                                Define specialized engineering positions and headcount requirements for the team.
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => setIsAddRoleModalOpen(true)}
                              className="px-5 py-2.5 bg-[#1B4332] hover:bg-[#123023] text-white text-xs font-black uppercase rounded-2xl transition-all shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
                            >
                              <Plus className="w-4 h-4 text-emerald-300" />
                              <span>Add Required Role</span>
                            </button>
                          </div>

                          {/* Role Cards List */}
                          {projectProfile.required_roles.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {projectProfile.required_roles.map((r: any) => (
                                <div
                                  key={r.id}
                                  className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#D8CFBC] shadow-2xs space-y-3 flex flex-col justify-between"
                                >
                                  <div>
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-sm font-black text-[#1B4332]">{r.title}</span>
                                      <div className="flex items-center gap-2">
                                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 text-[10px] font-black uppercase">
                                          {r.count || 1} {r.count === 1 ? 'Slot' : 'Slots'}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveRole(r.id)}
                                          className="text-gray-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                                          title="Remove role"
                                        >
                                          <X className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                    {r.description && (
                                      <p className="text-xs text-gray-600 font-medium mt-1 leading-relaxed">
                                        {r.description}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-8 text-center bg-[#FAF7F2] rounded-2xl border-2 border-dashed border-[#D8CFBC] space-y-2">
                              <Users className="w-8 h-8 text-gray-400 mx-auto" />
                              <p className="text-xs font-bold text-gray-700">No specific roles defined yet.</p>
                              <p className="text-[11px] text-gray-500 font-medium">
                                Click "Add Required Role" to outline key engineering positions (e.g. Lead Frontend Dev, ML Engineer).
                              </p>
                            </div>
                          )}

                          {/* Final Launch Actions Box */}
                          <div className="p-5 rounded-2xl bg-[#E2ECE9] border border-[#2D6A4F]/30 space-y-3">
                            <h5 className="text-xs font-black uppercase tracking-wider text-[#1B4332]">
                              Ready to finalize this project specification?
                            </h5>
                            <p className="text-[11px] text-[#2D6A4F] font-semibold leading-relaxed">
                              You can assign this specification as an official task to the Team Leader, or finalize and make it active immediately for the entire project.
                            </p>
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              <button
                                type="button"
                                onClick={handleAssignToLeader}
                                disabled={isAssigning}
                                className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>{isAssigning ? 'Assigning...' : 'Assign to Team Leader'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={handleMakeActive}
                                disabled={isActivating}
                                className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123023] text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                              >
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                                <span>{isActivating ? 'Activating...' : 'Finalize & Make Active'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* ═══════ FIXED BOTTOM NAVIGATION BAR ═══════ */}
            <div className="px-6 lg:px-10 py-4 border-t border-[#B8A790]/35 shrink-0 z-10 bg-[#F5F0E9] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  if (currentStep > 1) {
                    setCurrentStep((prev) => prev - 1);
                  } else {
                    navigate(backUrl);
                  }
                }}
                className="px-6 py-2.5 rounded-full border border-[#B8A790]/50 bg-white text-[#1B4332] text-xs font-black uppercase tracking-wider hover:bg-[#FAF7F2] transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <ArrowLeft className="w-4 h-4" /> {currentStep === 1 ? 'Workspace' : 'Back'}
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleManualSaveDraft}
                  disabled={isSavingDraft}
                  className="px-5 py-2.5 rounded-full border border-[#B8A790]/50 bg-white text-stone-800 text-xs font-black uppercase tracking-wider hover:bg-[#FAF7F2] transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4 text-[#1B4332]" />
                  <span>Save Draft</span>
                </button>

                {currentStep < WIZARD_STEPS.length ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => Math.min(prev + 1, WIZARD_STEPS.length))}
                    className="px-7 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#123023] text-white text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleMakeActive}
                    disabled={isActivating}
                    className="px-8 py-2.5 rounded-full bg-[#993300] hover:bg-[#662200] text-white text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                    <span>{isActivating ? 'Activating...' : 'Finalize & Make Active'}</span>
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* ══════════ ADD ROLE MODAL ══════════ */}
      <AnimatePresence>
        {isAddRoleModalOpen && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
            onClick={() => setIsAddRoleModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full bg-[#FFFDF9] rounded-3xl border-2 border-[#D8CFBC] p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#D8CFBC] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#1B4332] text-white flex items-center justify-center font-black">
                    <Users className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wider">
                    Add Required Team Role
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddRoleModalOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-black text-[#1B4332] uppercase tracking-wider mb-1">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    value={newRoleTitle}
                    onChange={(e) => setNewRoleTitle(e.target.value)}
                    placeholder="e.g. Lead Frontend Architect, ML Pipeline Engineer"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CFBC] bg-white font-semibold text-gray-900 focus:outline-none focus:border-[#1B4332]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-[#1B4332] uppercase tracking-wider mb-1">
                    Required Slots / Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newRoleCount}
                    onChange={(e) => setNewRoleCount(parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CFBC] bg-white font-semibold text-gray-900 focus:outline-none focus:border-[#1B4332]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-[#1B4332] uppercase tracking-wider mb-1">
                    Key Responsibilities & Skills
                  </label>
                  <textarea
                    rows={3}
                    value={newRoleDescription}
                    onChange={(e) => setNewRoleDescription(e.target.value)}
                    placeholder="e.g. Responsible for React frontend state, WebSocket telemetry integration, Tailwind CSS layout..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CFBC] bg-white font-medium text-gray-900 focus:outline-none focus:border-[#1B4332] resize-none leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#D8CFBC]">
                <button
                  type="button"
                  onClick={() => setIsAddRoleModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#D8CFBC] text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddRole}
                  className="px-5 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black uppercase tracking-wider hover:bg-[#123023] transition-all cursor-pointer shadow-xs"
                >
                  Add Role
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
};
