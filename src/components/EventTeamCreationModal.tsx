import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Plus, Users, Layers, ShieldCheck, UserPlus, Check, FileText
} from 'lucide-react';
import { StudentProfileService } from '@/services/studentProfile.service';
import { EventService } from '@/services/event.service';
import { RuleViolationAlertModal } from './RuleViolationAlertModal';
import { toast } from 'react-hot-toast';

export interface TeamMemberRoleInvite {
  id: string;
  roleTitle: string;
  inviteeName: string;
  inviteeEmail: string;
  inviteeGender: 'FEMALE' | 'MALE' | 'OTHER';
  actionType: 'invite_email' | 'post_job_feed';
}

export interface EventTeamCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  eventName: string;
  currentUser: any;
  isInline?: boolean;
  eventGovernancePolicy?: {
    min_team_size?: number;
    max_team_size?: number;
    require_female_member?: boolean;
    min_female_count?: number;
    require_cross_department?: boolean;
  };
  onTeamCreated: (newTeam: any) => void;
  initialTeamData?: any;
  isEditMode?: boolean;
}

export const EventTeamCreationModal: React.FC<EventTeamCreationModalProps> = ({
  isOpen,
  onClose,
  eventId,
  eventName,
  currentUser,
  isInline = false,
  eventGovernancePolicy,
  onTeamCreated,
  initialTeamData,
  isEditMode = false,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [teamName, setTeamName] = useState<string>('');
  const [teamBio, setTeamBio] = useState<string>('');
  
  // Published Problem Statements
  const [publishedPSList, setPublishedPSList] = useState<any[]>([]);
  const [loadingPS, setLoadingPS] = useState<boolean>(false);
  const [selectedPSId, setSelectedPSId] = useState<string>('');

  // Member Roles & Invitations
  const [roleInvites, setRoleInvites] = useState<TeamMemberRoleInvite[]>([]);
  const [newRoleTitle, setNewRoleTitle] = useState<string>('');
  const [newInviteeName, setNewInviteeName] = useState<string>('');
  const [newInviteeEmail, setNewInviteeEmail] = useState<string>('');
  const [newInviteeGender, setNewInviteeGender] = useState<'FEMALE' | 'MALE' | 'OTHER'>('FEMALE');
  const [newActionType, setNewActionType] = useState<'invite_email' | 'post_job_feed'>('invite_email');

  const [userGender, setUserGender] = useState<string>(currentUser?.gender || '');

  useEffect(() => {
    if (!userGender) {
      StudentProfileService.getProfile().then((prof) => {
        if (prof?.gender) setUserGender(prof.gender);
      }).catch(() => {});
    }
  }, [currentUser]);

  // Governance Policy Modal State
  const [showViolationModal, setShowViolationModal] = useState<boolean>(false);
  const [violationList, setViolationList] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Faculty Mentors List
  const [facultyList, setFacultyList] = useState<any[]>([]);
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>('');

  // Fetch Published Problem Statements and Faculty Mentors on open
  useEffect(() => {
    if (isOpen && eventId) {
      fetchPublishedPS();
      StudentProfileService.getFacultyMentors(eventId)
        .then((facs) => {
          const onlyFaculty = (facs || []).filter((f: any) =>
            (f.role === 'mentor' || f.role === 'faculty') &&
            f.role !== 'industry_expert' &&
            f.mentor_type !== 'industry' &&
            !f.company_name
          );
          setFacultyList(onlyFaculty);
        })
        .catch(() => setFacultyList([]));
    }
  }, [isOpen, eventId]);

  const fetchPublishedPS = async () => {
    try {
      setLoadingPS(true);
      const data = await StudentProfileService.getProblemStatements(eventId);
      // STRICT FILTER: Display ONLY problem statements published by the managing team (status === 'published')
      const publishedOnly = (data || []).filter((ps: any) => 
        ps.status === 'published' || ps.status === 'approved' || ps.is_published === true
      );
      setPublishedPSList(publishedOnly);
    } catch (err) {
      console.error('Failed to fetch published problem statements:', err);
    } finally {
      setLoadingPS(false);
    }
  };

  const handleAddRoleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleTitle.trim()) {
      toast.error('Please enter a role title');
      return;
    }
    if (newActionType === 'invite_email' && (!newInviteeName.trim() || !newInviteeEmail.trim())) {
      toast.error('Please enter the invitee name and valid email');
      return;
    }

    const newInvite: TeamMemberRoleInvite = {
      id: `role-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      roleTitle: newRoleTitle.trim(),
      inviteeName: newInviteeName.trim() || 'Vacant Role',
      inviteeEmail: newInviteeEmail.trim(),
      inviteeGender: newInviteeGender,
      actionType: newActionType,
    };

    setRoleInvites([...roleInvites, newInvite]);
    setNewRoleTitle('');
    setNewInviteeName('');
    setNewInviteeEmail('');
    setNewInviteeGender('FEMALE');
    toast.success(`Added ${newInvite.roleTitle} role to team charter!`);
  };

  const handleRemoveRoleInvite = (id: string) => {
    setRoleInvites(roleInvites.filter((r) => r.id !== id));
  };

  // Evaluate Event Manager Governance Rules Strictly
  const evaluateGovernanceRules = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // Total members = Leader (1) + Invited Email Members
    const emailInvites = roleInvites.filter((r) => r.actionType === 'invite_email');
    const totalTeamMembers = 1 + emailInvites.length;

    const minSize = eventGovernancePolicy?.min_team_size || 2;
    const maxSize = eventGovernancePolicy?.max_team_size || 6;

    if (totalTeamMembers < minSize) {
      errors.push(`Team Size Error: Event governance policy requires at least ${minSize} team members. Current team size is ${totalTeamMembers}. Please add team member invites.`);
    }

    if (totalTeamMembers > maxSize) {
      errors.push(`Team Size Error: Event governance policy restricts maximum team size to ${maxSize} members. Current team size is ${totalTeamMembers}. Please remove excess members.`);
    }

    // Gender Diversity Policy Evaluation
    const requireFemale = eventGovernancePolicy?.require_female_member ?? true;
    const minFemaleCount = eventGovernancePolicy?.min_female_count || 1;

    if (requireFemale) {
      const isFemale = (val: any) => {
        if (!val) return false;
        const s = String(val).trim().toUpperCase();
        return s === 'FEMALE' || s === 'F' || s === 'WOMAN' || s === 'GIRL' || s.startsWith('SHE');
      };
      const leaderIsFemale = isFemale(userGender || currentUser?.gender || (currentUser as any)?.studentProfile?.gender);
      let femaleCount = leaderIsFemale ? 1 : 0;

      emailInvites.forEach((r) => {
        if (isFemale(r.inviteeGender)) femaleCount++;
      });

      if (femaleCount < minFemaleCount) {
        errors.push(
          `Gender Diversity Policy Violation: Event policy requires at least ${minFemaleCount} female team member(s). Current female count is ${femaleCount}. Please invite female team members for your created roles.`
        );
      }
    }

    return { valid: errors.length === 0, errors };
  };

  useEffect(() => {
    if (isOpen && initialTeamData) {
      if (initialTeamData.name) setTeamName(initialTeamData.name);
      if (initialTeamData.bio) setTeamBio(initialTeamData.bio);
      const psId =
        initialTeamData.challenge_id ||
        initialTeamData.problem_statement_id ||
        initialTeamData.ps_id ||
        initialTeamData.TeamProblemStatements?.[0]?.problem_statement_id ||
        initialTeamData.TeamProblemStatements?.[0]?.challenge_id;
      if (psId) setSelectedPSId(String(psId));
    }
  }, [isOpen, initialTeamData]);

  const handleSubmitTeam = async () => {
    if (!teamName.trim()) {
      toast.error('Team Name is required');
      return;
    }

    if (isEditMode && initialTeamData?.id) {
      try {
        setSubmitting(true);
        const selectedPS = publishedPSList.find(
          (ps) => ps.id === selectedPSId || ps.psId === selectedPSId || ps.ps_id === selectedPSId
        );

        await EventService.updateTeamProfile(initialTeamData.id, {
          bio: teamBio.trim(),
        });

        if (selectedPS?.id) {
          await EventService.updateTeamProblemStatement(
            eventId,
            initialTeamData.id,
            selectedPS.id,
            selectedPS.title
          );
        }

        toast.success('Team details updated successfully!');
        const updatedTeam = await EventService.getMyTeam(eventId);
        onTeamCreated(updatedTeam || { ...initialTeamData, name: teamName, bio: teamBio });
        onClose();
      } catch (err: any) {
        console.error(err);
        toast.error(err?.response?.data?.message || 'Failed to update team');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // STRICT VALIDATION: Check Governance Rules
    const governanceCheck = evaluateGovernanceRules();
    if (!governanceCheck.valid) {
      setViolationList(governanceCheck.errors);
      setShowViolationModal(true);
      return; // STRICTLY BLOCK SUBMISSION
    }

    try {
      setSubmitting(true);
      const selectedPS = publishedPSList.find(
        (ps) => ps.id === selectedPSId || ps.psId === selectedPSId || ps.ps_id === selectedPSId
      );

      const payload = {
        name: teamName.trim(),
        bio: teamBio.trim(),
        problem_statement_id: selectedPS?.id || selectedPSId || undefined,
        ps_id: selectedPS?.psId || selectedPS?.ps_id || undefined,
        ps_title: selectedPS?.title || undefined,
        role_invites: roleInvites.map((r) => ({
          role_title: r.roleTitle,
          name: r.inviteeName,
          email: r.inviteeEmail,
          gender: r.inviteeGender,
          action_type: r.actionType,
        })),
      };

      const newTeam = await StudentProfileService.createTeamWithPS(eventId, payload);
      toast.success('Team Charter Created & Member Invites Sent Successfully!');
      onTeamCreated(newTeam);
      onClose();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to create team');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const content = (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className={`relative w-full ${isInline ? 'my-2' : 'max-w-3xl my-8'} bg-white rounded-3xl border border-[#EFEBE4] shadow-xl overflow-hidden`}
    >
          {/* Header Banner Styled Like Charter Form */}
          <div className="px-6 py-5 bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#1B4332] text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white shrink-0">
                <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-[10px] font-black tracking-widest uppercase bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded border border-amber-300/30">
                  {isEditMode ? 'Edit Team Charter' : 'Event Team Charter Setup'}
                </span>
                <h2 className="text-lg font-black text-white leading-tight mt-0.5">
                  {isEditMode ? `Edit Team: ${teamName || eventName}` : `Create Team for ${eventName}`}
                </h2>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stepper Tabs */}
          <div className="flex border-b border-stone-200 bg-[#FAF8F5] px-6 py-2.5 gap-2 overflow-x-auto">
            {[
              { num: 1, label: 'Team & Problem Statement', icon: Layers },
              { num: 2, label: 'Roles & Member Invites', icon: UserPlus },
              { num: 3, label: 'Governance Check & Finish', icon: ShieldCheck },
            ].map((step) => {
              const Icon = step.icon;
              const isActive = activeStep === step.num;
              return (
                <button
                  key={step.num}
                  onClick={() => setActiveStep(step.num)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#2D6A4F] text-white shadow-sm'
                      : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>
                    {step.num}. {step.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto bg-[#FAF9F6]">
            {/* STEP 1: TEAM DETAILS & PUBLISHED PROBLEM STATEMENTS */}
            {activeStep === 1 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                    <Users className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Basic Team Details</span>
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                      Team Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g. InnovateX CyberGuardians"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm bg-white text-stone-900 font-semibold focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                      Team Bio & Mission
                    </label>
                    <textarea
                      rows={2}
                      value={teamBio}
                      onChange={(e) => setTeamBio(e.target.value)}
                      placeholder="Describe your team's focus, technical capabilities, and project goals..."
                      className="w-full p-3 rounded-xl border border-stone-200 text-xs bg-white text-stone-900 font-medium focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {/* PUBLISHED PROBLEM STATEMENTS LIST (STRICTLY PUBLISHED BY MANAGING TEAM) */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#2D6A4F]" />
                      <span>Select Published Problem Statement</span>
                    </h3>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Managing Team Approved ({publishedPSList.length})
                    </span>
                  </div>

                  {loadingPS ? (
                    <p className="text-xs text-stone-500 italic">Fetching published problem statements...</p>
                  ) : publishedPSList.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
                      No published problem statements available yet for this event. You can still create your team now and select a problem statement later.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {publishedPSList.map((ps) => {
                        const isSelected = selectedPSId === ps.id;
                        return (
                          <div
                            key={ps.id}
                            onClick={() => setSelectedPSId(ps.id)}
                            className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-[#FAF6F0] border-[#2D6A4F] text-stone-900 shadow-sm ring-1 ring-[#2D6A4F]'
                                : 'bg-white border-stone-200 text-stone-600 hover:border-emerald-300'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-black text-[10px] text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 uppercase tracking-wide">
                                  {ps.psId || ps.ps_id || `PS-${ps.id?.substring(0, 6)}`}
                                </span>
                                <span className="font-bold text-stone-900 text-xs">
                                  {ps.title}
                                </span>
                              </div>
                              <span className="text-[9px] px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200 font-bold shrink-0">
                                {ps.submittingDept || ps.category || 'Institutional Challenge'}
                              </span>
                            </div>
                            <p className="text-stone-600 text-[11px] line-clamp-2 mt-1.5 leading-relaxed">
                              {ps.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* INSTITUTION FACULTY ADVISOR SELECTION */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                    <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Onboard Institution Faculty Advisor</span>
                  </h3>

                  {facultyList.length === 0 ? (
                    <p className="text-xs text-stone-500 italic">No institution faculty members listed yet. You can onboard a faculty advisor later in the governance hub.</p>
                  ) : (
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-stone-700 uppercase">
                        Select Institution Faculty Member
                      </label>
                      <select
                        value={selectedFacultyId}
                        onChange={(e) => setSelectedFacultyId(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs bg-white text-stone-900 font-bold"
                      >
                        <option value="">-- Choose Institution Faculty Advisor --</option>
                        {facultyList.map((fac) => (
                          <option key={fac.id} value={fac.id}>
                            {fac.display_name || fac.name} ({fac.department || 'Faculty Advisor'}) - {fac.email}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setActiveStep(2)}
                    className="px-6 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold shadow-md transition-all"
                  >
                    Next: Add Roles & Member Invites →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: ROLES & MEMBER INVITATIONS */}
            {activeStep === 2 && (
              <div className="space-y-6">
                {/* Form to Add a Role */}
                <form onSubmit={handleAddRoleInvite} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                    <UserPlus className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Define Team Roles & Assign Invites</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Role Title</label>
                      <input
                        type="text"
                        value={newRoleTitle}
                        onChange={(e) => setNewRoleTitle(e.target.value)}
                        placeholder="e.g. Lead Full-Stack Developer"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Fulfillment Option</label>
                      <select
                        value={newActionType}
                        onChange={(e: any) => setNewActionType(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-white text-stone-900 font-semibold"
                      >
                        <option value="invite_email">Invite Specific Person via Email</option>
                        <option value="post_job_feed">Publish Role Vacancy to Job Feed</option>
                      </select>
                    </div>

                    {newActionType === 'invite_email' && (
                      <>
                        <div>
                          <label className="block text-stone-700 font-bold mb-1">Invitee Full Name</label>
                          <input
                            type="text"
                            value={newInviteeName}
                            onChange={(e) => setNewInviteeName(e.target.value)}
                            placeholder="e.g. Ananya Sharma"
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-white text-stone-900 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-stone-700 font-bold mb-1">Invitee Email Address</label>
                          <input
                            type="email"
                            value={newInviteeEmail}
                            onChange={(e) => setNewInviteeEmail(e.target.value)}
                            placeholder="ananya@institution.edu"
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-white text-stone-900 font-semibold"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-stone-700 font-bold mb-1">Invitee Gender (For Diversity Verification)</label>
                          <select
                            value={newInviteeGender}
                            onChange={(e: any) => setNewInviteeGender(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-white text-stone-900 font-semibold"
                          >
                            <option value="FEMALE">Female</option>
                            <option value="MALE">Male</option>
                            <option value="OTHER">Other / Prefer not to say</option>
                          </select>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Role & Invitee to Charter</span>
                    </button>
                  </div>
                </form>

                {/* List of Added Roles */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wide flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Configured Team Roles ({roleInvites.length + 1} Total Member(s))</span>
                  </h3>

                  {/* Leader Card */}
                  <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-emerald-950 block">{currentUser?.display_name || currentUser?.name || 'Team Leader'}</span>
                      <span className="text-emerald-700 text-[10px] font-medium">{currentUser?.email} (Leader • {currentUser?.gender || 'Male'})</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wider">
                      Team Leader
                    </span>
                  </div>

                  {/* Added Invites */}
                  {roleInvites.map((invite) => (
                    <div key={invite.id} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-900">{invite.roleTitle}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                            {invite.actionType === 'invite_email' ? `Invited: ${invite.inviteeName}` : 'Job Feed Vacancy'}
                          </span>
                        </div>
                        {invite.actionType === 'invite_email' && (
                          <span className="text-stone-500 text-[10px] block mt-0.5">
                            Email: {invite.inviteeEmail} • Gender: {invite.inviteeGender}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleRemoveRoleInvite(invite.id)}
                        className="p-1 text-stone-400 hover:text-rose-600 rounded transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    onClick={() => setActiveStep(1)}
                    className="px-5 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-700 text-xs font-bold"
                  >
                    ← Back: Team Details
                  </button>
                  <button
                    onClick={() => setActiveStep(3)}
                    className="px-6 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold shadow-md"
                  >
                    Next: Governance Check & Create →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: GOVERNANCE CHECK & FINISH */}
            {activeStep === 3 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                    <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Event Governance Policy Pre-Submission Audit</span>
                  </h3>

                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2 text-xs">
                    <div className="flex justify-between border-b border-stone-200/60 pb-1.5">
                      <span className="text-stone-600 font-semibold">Team Name:</span>
                      <span className="font-bold text-stone-900">{teamName || 'Not specified'}</span>
                    </div>
                    <div className="flex justify-between border-b border-stone-200/60 pb-1.5">
                      <span className="text-stone-600 font-semibold">Total Team Size:</span>
                      <span className="font-bold text-stone-900">{1 + roleInvites.filter((r) => r.actionType === 'invite_email').length} Member(s)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-600 font-semibold">Female Diversity Quota:</span>
                      <span className="font-bold text-stone-900">
                        { (currentUser?.gender?.toUpperCase() === 'FEMALE' ? 1 : 0) + roleInvites.filter((r) => r.inviteeGender === 'FEMALE').length } Female Member(s)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    onClick={() => setActiveStep(2)}
                    className="px-5 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-700 text-xs font-bold"
                  >
                    ← Back: Edit Roles
                  </button>

                  <button
                    onClick={handleSubmitTeam}
                    disabled={submitting}
                    className="px-8 py-3 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-extrabold shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>{submitting ? 'Saving...' : isEditMode ? 'Update Team Details' : 'Confirm & Create Team Charter'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
  );

  return (
    <>
      <AnimatePresence>
        {isInline ? (
          <div className="p-4 md:p-6 bg-[#FAF8F5] min-h-[82vh] flex items-center justify-center">
            {content}
          </div>
        ) : (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm overflow-y-auto">
            {content}
          </div>
        )}
      </AnimatePresence>

      {/* RULE VIOLATION ALERT MODAL (POPUP NOT TOAST) */}
      <RuleViolationAlertModal
        isOpen={showViolationModal}
        onClose={() => setShowViolationModal(false)}
        violations={violationList}
      />
    </>
  );
};
