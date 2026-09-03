import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '@/components/layout';
import { EventService } from '@/services/event.service';
import { toast, Toaster } from 'react-hot-toast';
import {
  ArrowLeft, CheckCircle2, Save, Send,
  ShieldCheck, Plus, X, Users, Loader2, Sparkles
} from 'lucide-react';

export const ProjectSpecificationPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId, projectId } = useParams<{ eventId: string; projectId: string }>();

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
        // Allow auto-save after initial fetch is done
        setTimeout(() => {
          isInitialLoad.current = false;
        }, 800);
      }
    };

    fetchProfile();
  }, [projectId]);

  // Debounced Auto-Save Draft
  useEffect(() => {
    if (isInitialLoad.current || !projectId || loading) return;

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
        // silent auto-save fallback
      } finally {
        setIsSavingDraft(false);
      }
    }, 1800);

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
    loading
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
  const handleAddTechTag = () => {
    const trimmed = newTechInput.trim();
    if (!trimmed) return;
    if (!projectProfile.technical_stack.includes(trimmed)) {
      setProjectProfile((prev) => ({
        ...prev,
        technical_stack: [...prev.technical_stack, trimmed],
      }));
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

  const status = projectProfile.project_profile_status || 'draft';
  const isCharterActive = status === 'active';
  const isAssignedLeader = status === 'assigned_to_leader';

  const backUrl = eventId && projectId
    ? `/events/${eventId}/projects/${projectId}`
    : eventId
    ? `/events/${eventId}`
    : '/participant-dashboard';

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FAF8F5] text-stone-900 font-sans pb-28">
        {/* ══════════ TOP HEADER BAR ══════════ */}
        <div className="w-full bg-white border-b border-[#E8DFD1] sticky top-0 z-30 shadow-2xs px-4 sm:px-6 lg:px-8 py-4">
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* BACK BUTTON + FORM TITLE */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(backUrl)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-700 transition-all cursor-pointer shadow-2xs shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-[#1B4332]" />
                <span>Back to Workspace</span>
              </button>

              <div className="border-l border-stone-200 pl-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">
                    Project Profile & Specification
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isCharterActive
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : isAssignedLeader
                        ? 'bg-blue-100 text-blue-900 border border-blue-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {isCharterActive
                      ? 'Active & Published'
                      : isAssignedLeader
                      ? 'Assigned to Team Leader'
                      : 'Draft in Progress'}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-stone-500">
                  Complete the project profile and architecture details for this team.
                </p>
              </div>
            </div>

            {/* STATUS & AUTO-SAVE INDICATOR */}
            <div className="flex items-center gap-3 shrink-0">
              {isSavingDraft ? (
                <span className="text-xs text-stone-500 font-bold flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B4332]" />
                  <span>Saving draft...</span>
                </span>
              ) : lastSavedTime ? (
                <span className="text-xs text-stone-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Auto-saved at {lastSavedTime}</span>
                </span>
              ) : null}

              <button
                type="button"
                onClick={handleManualSaveDraft}
                disabled={isSavingDraft}
                className="px-4 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-stone-800 text-xs font-black transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>Save Draft</span>
              </button>
            </div>
          </div>
        </div>

        {/* ══════════ MAIN FORM BODY ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-6">
          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
              <p className="text-xs font-bold text-stone-500">Loading project specification form...</p>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto space-y-6">

              {/* 1. SELECTED PROBLEM STATEMENT DETAILS */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Selected Problem Statement Details</span>
                  </span>
                  {projectProfile.challenge?.track && (
                    <span className="text-xs font-mono font-bold text-stone-500">
                      Track: {projectProfile.challenge.track}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-black text-stone-900">
                  {projectProfile.challenge?.title ||
                    projectProfile.project_title ||
                    'Selected Problem Statement'}
                </h3>

                <p className="text-xs text-stone-700 font-medium leading-relaxed whitespace-pre-line">
                  {projectProfile.challenge?.description ||
                    projectProfile.project_description ||
                    'The student team has selected this problem statement for the hackathon project charter.'}
                </p>

                {projectProfile.challenge?.submitting_entity && (
                  <div className="pt-2 border-t border-stone-100 text-xs text-stone-600 font-medium flex items-center gap-2">
                    <span className="font-bold text-stone-800">Publishing Entity:</span>
                    <span>{projectProfile.challenge.submitting_entity}</span>
                  </div>
                )}
              </div>

              {/* 2. PROJECT WORKING TITLE / CODENAME */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-3">
                <label className="block text-xs font-black uppercase tracking-wider text-stone-800">
                  Project Working Title / Codename *
                </label>
                <input
                  type="text"
                  value={projectProfile.project_title}
                  onChange={(e) =>
                    setProjectProfile((prev) => ({ ...prev, project_title: e.target.value }))
                  }
                  placeholder="e.g. Multilingual Cooperative Governance & Legal Assistance Chatbot"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] text-sm font-bold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332] focus:bg-white transition-all"
                />
                <p className="text-[11px] text-stone-500 font-medium">
                  The primary display title of the engineering solution built by this team.
                </p>
              </div>

              {/* 3. ARCHITECTURAL SCOPE & TECHNICAL BLUEPRINT */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-3">
                <label className="block text-xs font-black uppercase tracking-wider text-stone-800">
                  Architectural Scope & Technical Blueprint
                </label>
                <textarea
                  rows={5}
                  value={projectProfile.project_description}
                  onChange={(e) =>
                    setProjectProfile((prev) => ({ ...prev, project_description: e.target.value }))
                  }
                  placeholder="Detail the technical approach, system design, data pipelines, microservices architecture, and engineering constraints for this team..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332] focus:bg-white leading-relaxed transition-all"
                />
                <p className="text-[11px] text-stone-500 font-medium">
                  Provide architectural guidelines, key modules, and milestones expected from the student developers.
                </p>
              </div>

              {/* 4. REQUIRED TECHNOLOGY STACK & DEPENDENCIES */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-3">
                <label className="block text-xs font-black uppercase tracking-wider text-stone-800">
                  Required Technology Stack & Dependencies ({projectProfile.technical_stack.length})
                </label>

                <div className="flex flex-wrap gap-2 items-center p-3 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] min-h-[52px]">
                  {projectProfile.technical_stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-bold text-stone-800 flex items-center gap-1.5 shadow-2xs"
                    >
                      <span>{tech}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTechTag(tech)}
                        className="text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}

                  <div className="flex items-center gap-1">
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
                      placeholder="Add tech (e.g. PyTorch, React)..."
                      className="px-3 py-1.5 rounded-xl text-xs bg-transparent border-none focus:outline-none placeholder:text-stone-400 font-medium min-w-[170px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddTechTag}
                      className="px-3 py-1.5 rounded-xl bg-[#1B4332] text-white text-xs font-black hover:bg-[#123124] transition-all cursor-pointer shadow-2xs"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* 5. REQUIRED TEAM ROLES & SKILL PROFILES */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-stone-800">
                      Required Team Roles & Skill Profiles ({projectProfile.required_roles.length})
                    </label>
                    <p className="text-[11px] text-stone-500 font-medium">
                      Specify specialized roles and skill sets needed for project delivery.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAddRoleModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black hover:bg-[#123124] transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Required Role</span>
                  </button>
                </div>

                {projectProfile.required_roles.length === 0 ? (
                  <div className="p-8 text-center bg-[#FAF6F0] rounded-2xl border border-[#E8DFD1] space-y-1">
                    <Users className="w-6 h-6 text-stone-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-stone-700">No specific roles defined yet.</p>
                    <p className="text-[10px] text-stone-500">
                      Click "Add Required Role" to outline key engineering positions for the team.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {projectProfile.required_roles.map((r: any) => (
                      <div
                        key={r.id}
                        className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2 flex flex-col justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-stone-900">{r.title}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[9px] font-black uppercase">
                                {r.count || 1} {r.count === 1 ? 'Slot' : 'Slots'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveRole(r.id)}
                                className="text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          {r.description && (
                            <p className="text-[11px] text-stone-600 font-medium line-clamp-2">
                              {r.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>

        {/* ══════════ STICKY BOTTOM ACTION FOOTER BAR ══════════ */}
        <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E8DFD1] py-3.5 px-4 sm:px-6 lg:px-8 shadow-lg">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-stone-600 font-medium flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Draft changes save automatically as you make progress.</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleManualSaveDraft}
                disabled={isSavingDraft}
                className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-800 transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>Save Draft</span>
              </button>

              <button
                type="button"
                onClick={handleAssignToLeader}
                disabled={isAssigning}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Assign to Team Leader</span>
              </button>

              <button
                type="button"
                onClick={handleMakeActive}
                disabled={isActivating}
                className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>Make Active</span>
              </button>
            </div>
          </div>
        </div>

        {/* ══════════ ADD ROLE MODAL ══════════ */}
        {isAddRoleModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-[#E8DFD1] shadow-xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="text-base font-black text-stone-900">Add Required Role</h3>
                <button
                  type="button"
                  onClick={() => setIsAddRoleModalOpen(false)}
                  className="text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Role Title *</label>
                  <input
                    type="text"
                    value={newRoleTitle}
                    onChange={(e) => setNewRoleTitle(e.target.value)}
                    placeholder="e.g. Fullstack Engineer, ML Architect"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-bold text-stone-900 focus:outline-none focus:border-[#1B4332]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Slots Needed</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newRoleCount}
                    onChange={(e) => setNewRoleCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-bold text-stone-900 focus:outline-none focus:border-[#1B4332]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Key Responsibilities / Skills</label>
                  <textarea
                    rows={3}
                    value={newRoleDescription}
                    onChange={(e) => setNewRoleDescription(e.target.value)}
                    placeholder="Describe specific technologies, deliverables, or module ownership..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-medium text-stone-900 focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddRoleModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddRole}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black hover:bg-[#123124] cursor-pointer shadow-xs"
                >
                  Save Role
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ProjectSpecificationPage;
