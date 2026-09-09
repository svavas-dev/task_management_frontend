import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  UserPlus,
  Send,
  Mail,
  Briefcase,
  Users,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Loader2,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Copy
} from 'lucide-react';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { toast } from 'react-hot-toast';
import { emitRealtimeEvent } from '@/utils/realtimeSync';

// Exact Task Management Charter-aligned warm brown / beige / green theme colors
const modalColors = {
  primary: '#8B7E74', // Signature Brown
  primaryLight: '#B8A790',
  primaryDark: '#6E6259',
  primaryBg: 'rgba(139, 126, 116, 0.08)',
  secondary: '#BFB09C', // Sand Beige
  success: '#2D6A4F', // Soft green for success indicators
  darkSuccess: '#1B4332', // Deep forest green
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#6B7280',

  textPrimary: '#3D342E', // Muted Dark Brown/Charcoal
  textSecondary: '#6E6259', // Medium Brown
  textTertiary: '#8C8375', // Sand Grey

  background: '#FAF9F6', // Warm Cream
  surface: '#FFFFFF',
  border: '#B8A790',
  divider: '#EAE3D8',
  highlight: 'rgba(139, 126, 116, 0.06)',

  gradientPrimary: 'linear-gradient(135deg, #6E6259, #8B7E74)',
  gradientSecondary: 'linear-gradient(135deg, #8B7E74, #B8A790)',
  gradientSuccess: 'linear-gradient(135deg, #2D6A4F 0%, #1B4332 100%)',
};

export interface RoleVacancyInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  teamId: string;
  currentTeamSize?: number;
  maxTeamSize?: number;
  isMaxCapacityReached?: boolean;
  prefillCandidate?: any;
  onMemberAdded?: (member: any) => void;
  onVacancyPublished?: (vacancy: any) => void;
  onInviteSuccess?: () => void;
  inviteCode?: string;
}

export const RoleVacancyInviteModal: React.FC<RoleVacancyInviteModalProps> = ({
  isOpen,
  onClose,
  eventId,
  teamId,
  currentTeamSize = 1,
  maxTeamSize = 5,
  isMaxCapacityReached = false,
  prefillCandidate,
  onVacancyPublished,
  onInviteSuccess,
  inviteCode,
}) => {
  const [activeTab, setActiveTab] = useState<'direct_invite' | 'post_vacancy'>('direct_invite');

  // Mobile 2-Step Form Flow
  const [mobileStep, setMobileStep] = useState<1 | 2>(1);

  // Direct Invite Quota State (1 Free Direct Invite per person)
  const [directInviteQuota, setDirectInviteQuota] = useState<{
    free_direct_invites_total: number;
    free_direct_invites_used: number;
    free_direct_invites_remaining: number;
    is_exhausted: boolean;
    invite_code?: string;
    message?: string;
  } | null>(null);

  // Custom Role (Freeform Text Input - No Dropdown)
  const [customRole, setCustomRole] = useState('');
  const [roleError, setRoleError] = useState<string | null>(null);

  // Direct Invite State
  const [inviteEmail, setInviteEmail] = useState('');
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [verifiedCandidate, setVerifiedCandidate] = useState<any | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [inviteMessage, setInviteMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Post Vacancy State
  const [skillInput, setSkillInput] = useState('');
  const [vacancySkills, setVacancySkills] = useState<string[]>([]);
  const [vacancyDescription, setVacancyDescription] = useState('');

  // Scroll freeze & ESC listener
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Open state initialization & candidate prefill
  useEffect(() => {
    if (isOpen) {
      setMobileStep(1);
      setRoleError(null);
      setVerificationError(null);
      setInviteMessage('');
      setSkillInput('');
      setVacancySkills([]);
      setVacancyDescription('');

      if (prefillCandidate) {
        setInviteEmail(prefillCandidate.email || '');
        setVerifiedCandidate({
          name: prefillCandidate.display_name || prefillCandidate.name || 'Candidate',
          email: prefillCandidate.email,
          department: prefillCandidate.department,
          gender: prefillCandidate.gender,
        });
        if (prefillCandidate.department) {
          setCustomRole(`${prefillCandidate.department} Specialist`);
        } else {
          setCustomRole('Core Team Member');
        }
      } else {
        setCustomRole('');
        setInviteEmail('');
        setVerifiedCandidate(null);
      }
    }
  }, [isOpen, prefillCandidate]);

  // Fetch direct invite quota status when modal opens
  useEffect(() => {
    if (isOpen && teamId) {
      EventService.getDirectInviteStatus(teamId)
        .then((status) => {
          if (status) {
            setDirectInviteQuota(status);
          }
        })
        .catch(() => null);
    }
  }, [isOpen, teamId]);

// Helper to safely extract string error messages from backend responses ({ error: { message, statusCode } })
const extractErrorMessage = (err: any, fallback: string): string => {
  const errorField = err?.response?.data?.error;
  if (typeof errorField === 'string') return errorField;
  if (errorField && typeof errorField.message === 'string') return errorField.message;
  if (typeof err?.response?.data?.message === 'string') return err.response.data.message;
  if (typeof err?.message === 'string') return err.message;
  return fallback;
};

  // Verify email against dataset
  const handleVerifyEmail = async () => {
    const trimmed = inviteEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setVerificationError('Please enter a valid email address.');
      setVerifiedCandidate(null);
      return;
    }

    try {
      setIsVerifyingEmail(true);
      setVerificationError(null);
      setVerifiedCandidate(null);

      const res = await EventService.verifyParticipantEmail(eventId, trimmed);
      const isVerified = (res && res.exists && res.user) || (res && res.verified && (res.participant || res.user));
      const candidate = res?.user || res?.participant;

      if (isVerified && candidate) {
        setVerifiedCandidate(candidate);
        toast.success(`Verified: ${candidate.name} (${candidate.department || 'Student'})`);
      } else {
        setVerificationError(
          res?.message || 'Email not found in event registration dataset. Please ensure the student is registered.'
        );
      }
    } catch (err: any) {
      setVerificationError(
        extractErrorMessage(err, 'Verification service error. Please try again.')
      );
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  // Skill tags helpers
  const handleAddSkill = (e?: React.KeyboardEvent | React.MouseEvent) => {
    if (e && 'key' in e && e.key !== 'Enter') return;
    if (e && 'preventDefault' in e) e.preventDefault();

    const trimmed = skillInput.trim();
    if (trimmed && !vacancySkills.includes(trimmed)) {
      setVacancySkills([...vacancySkills, trimmed]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setVacancySkills(vacancySkills.filter((s) => s !== skillToRemove));
  };

  // Mobile Step 1 Next Validator
  const handleMobileNext = () => {
    if (!customRole.trim()) {
      setRoleError('Please enter a role title to proceed.');
      return;
    }
    setRoleError(null);
    setMobileStep(2);
  };

  // Submit Handler
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!customRole.trim()) {
      setRoleError('Please enter a role title.');
      setMobileStep(1);
      return;
    }

    if (activeTab === 'direct_invite') {
      if (isMaxCapacityReached) {
        toast.error(`Team is at maximum capacity (${maxTeamSize} members).`);
        return;
      }
      if (directInviteQuota?.is_exhausted) {
        const teamCode = inviteCode || directInviteQuota?.invite_code || 'available on dashboard';
        toast.error(
          `You have exhausted your free direct invite options (3/3 used). Please use your Team Code (${teamCode}) to ask your members to join, or contact sales to access more of this resource.`
        );
        return;
      }
      if (!verifiedCandidate) {
        setVerificationError('Please enter and verify the student email address first.');
        setMobileStep(2);
        return;
      }

      try {
        setIsSubmitting(true);
        if (!teamId) {
          toast.error('No team found. Please create or select a team first.');
          return;
        }

        const candidateEmail = verifiedCandidate.email;

        // Execute real API call to dispatch team candidate invitation (pending status)
        await EventService.sendCandidateInvite(eventId || '', {
          teamId,
          candidateEmail: candidateEmail,
          candidateName: verifiedCandidate.name || candidateEmail.split('@')[0],
          roleTitle: customRole.trim(),
          message: `Invitation to join Team as ${customRole.trim()}`,
        });

        // Mark local quota as exhausted (1 free invite used)
        setDirectInviteQuota({
          free_direct_invites_total: 1,
          free_direct_invites_used: 1,
          free_direct_invites_remaining: 0,
          is_exhausted: true,
          invite_code: inviteCode || directInviteQuota?.invite_code,
        });

        if (onInviteSuccess) {
          onInviteSuccess();
        }

        try {
          emitRealtimeEvent({
            type: 'team:invitation_sent',
            eventId: eventId,
            teamId: teamId,
            email: candidateEmail,
            role: customRole.trim(),
          });
        } catch {}

        toast.success(`Invitation sent to ${verifiedCandidate.name}! Awaiting candidate acceptance on their dashboard.`);
        onClose();
      } catch (err: any) {
        const errorMsg = extractErrorMessage(err, 'Failed to send invitation');
        if (errorMsg.toLowerCase().includes('exhausted your free direct invite')) {
          setDirectInviteQuota((prev) => ({
            ...(prev || { free_direct_invites_total: 1, free_direct_invites_used: 1, free_direct_invites_remaining: 0, is_exhausted: true }),
            is_exhausted: true,
            free_direct_invites_remaining: 0,
          }));
        }
        toast.error(errorMsg);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Post Vacancy to Job Feed
      try {
        setIsSubmitting(true);
        const payload = {
          event_id: eventId,
          team_id: teamId,
          role_title: customRole.trim(),
          required_skills: vacancySkills,
          skills: vacancySkills,
          description: vacancyDescription.trim() || inviteMessage.trim() || undefined,
          eligibility: vacancyDescription.trim() || undefined,
        };

        await StudentProfileService.createJobPost(payload);

        if (onVacancyPublished) {
          onVacancyPublished(payload);
        }
        if (onInviteSuccess) {
          onInviteSuccess();
        }

        toast.success(`Vacancy for "${customRole.trim()}" published to event Talent Feed!`);
        onClose();
      } catch (err: any) {
        toast.error(extractErrorMessage(err, 'Failed to post vacancy.'));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (!isOpen) return null;

  // ── Step 1 Content: Invitation Mode & Role Title ──
  const renderStep1Fields = () => (
    <div className="space-y-6">
      {/* Member Action Type Selection */}
      <div>
        <label
          className="block text-xs font-bold uppercase tracking-wider mb-2"
          style={{ color: modalColors.textSecondary }}
        >
          Invitation Mode
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('direct_invite');
              setRoleError(null);
            }}
            className="p-3.5 sm:p-4 rounded-xl text-left transition-all duration-200 cursor-pointer flex flex-col gap-1 border-2"
            style={{
              background: activeTab === 'direct_invite' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
              borderColor: activeTab === 'direct_invite' ? modalColors.primary : 'transparent',
              borderLeftWidth: activeTab === 'direct_invite' ? '4px' : '2px',
              borderLeftColor: activeTab === 'direct_invite' ? modalColors.primary : 'transparent',
              boxShadow: activeTab === 'direct_invite' ? '0 4px 6px -1px rgba(0, 0, 0, 0.05)' : 'none',
            }}
          >
            <Users
              size={18}
              style={{ color: activeTab === 'direct_invite' ? modalColors.primary : modalColors.textTertiary }}
            />
            <p
              className="font-bold text-xs sm:text-sm mt-1"
              style={{ color: activeTab === 'direct_invite' ? modalColors.primary : modalColors.textPrimary }}
            >
              Direct Member Invite
            </p>
            <p className="text-[11px] text-stone-500">
              Verified institutional email
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('post_vacancy');
              setRoleError(null);
            }}
            className="p-3.5 sm:p-4 rounded-xl text-left transition-all duration-200 cursor-pointer flex flex-col gap-1 border-2"
            style={{
              background: activeTab === 'post_vacancy' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
              borderColor: activeTab === 'post_vacancy' ? modalColors.primary : 'transparent',
              borderLeftWidth: activeTab === 'post_vacancy' ? '4px' : '2px',
              borderLeftColor: activeTab === 'post_vacancy' ? modalColors.primary : 'transparent',
              boxShadow: activeTab === 'post_vacancy' ? '0 4px 6px -1px rgba(0, 0, 0, 0.05)' : 'none',
            }}
          >
            <Briefcase
              size={18}
              style={{ color: activeTab === 'post_vacancy' ? modalColors.primary : modalColors.textTertiary }}
            />
            <p
              className="font-bold text-xs sm:text-sm mt-1"
              style={{ color: activeTab === 'post_vacancy' ? modalColors.primary : modalColors.textPrimary }}
            >
              Post Vacancy to Feed
            </p>
            <p className="text-[11px] text-stone-500">
              Public role recruitment
            </p>
          </button>
        </div>
      </div>

      {/* CUSTOM ROLE INPUT (FREEFORM TEXT - NO DROPDOWN) */}
      <div>
        <label
          className="block text-xs font-bold uppercase tracking-wider mb-2"
          style={{ color: modalColors.textSecondary }}
        >
          Assign Role Title <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Briefcase size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={customRole}
            onChange={(e) => {
              setCustomRole(e.target.value);
              setRoleError(null);
            }}
            placeholder="e.g. Lead Frontend Developer, AI/ML Specialist..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border font-bold"
            style={{ borderColor: roleError ? '#EF4444' : modalColors.border, color: modalColors.textPrimary }}
          />
        </div>
        {roleError && <p className="text-xs text-red-600 font-semibold mt-1.5">{roleError}</p>}
      </div>

      {/* IF VACANCY MODE: SKILLS TAG PICKER */}
      {activeTab === 'post_vacancy' && (
        <div>
          <label
            className="block text-xs font-bold uppercase tracking-wider mb-2"
            style={{ color: modalColors.textSecondary }}
          >
            Required Technical Skills & Competencies
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleAddSkill}
              placeholder="Type a skill and press Enter (e.g. Python, Docker, Figma)..."
              className="flex-1 px-3.5 py-2 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border"
              style={{ borderColor: modalColors.border }}
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-3.5 py-2 rounded-xl text-white text-xs font-bold shrink-0 cursor-pointer"
              style={{ background: modalColors.primaryDark }}
            >
              <Plus size={14} />
            </button>
          </div>

          {vacancySkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {vacancySkills.map((sk) => (
                <span
                  key={sk}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs"
                  style={{
                    background: '#FFFFFF',
                    color: modalColors.darkSuccess,
                    border: `1px solid ${modalColors.border}`,
                  }}
                >
                  <span>{sk}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(sk)}
                    className="hover:text-red-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  // ── Step 2 Content: Email Verification & Message OR Vacancy Details ──
  const renderStep2Fields = () => (
    <div className="space-y-5">
      <div>
        <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#1B4332] bg-white/40 px-2 py-1 rounded">
          {activeTab === 'direct_invite' ? 'Candidate Verification' : 'Public Job Feed Vacancy'}
        </span>
        <h4 className="text-base sm:text-lg font-extrabold mt-2 text-[#1B4332]">
          {activeTab === 'direct_invite' ? 'Send Direct Invitation' : 'Publish Open Spot'}
        </h4>
        <p className="text-xs text-[#3D342E] mt-1 font-semibold opacity-90">
          {activeTab === 'direct_invite'
            ? 'Verify institutional email address to extend a formal invitation to join your team.'
            : 'Publish this role opening to the live talent feed for candidates to apply.'}
        </p>
      </div>

      {activeTab === 'direct_invite' ? (
        <div className="space-y-4">
          {/* DIRECT INVITE QUOTA BANNER */}
          {directInviteQuota?.is_exhausted ? (
            <div className="p-4 rounded-xl border-2 border-amber-400 bg-amber-50/95 shadow-xs space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                    Free Direct Invite Option Exhausted
                  </h5>
                  <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                    You have used your 3 free direct candidate invites (${directInviteQuota?.free_direct_invites_used || 3}/3 used). Please ask your teammates to join using your <strong>Team Code</strong>, or contact sales to access more direct invite resources.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-200">
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-amber-300 font-mono font-bold text-xs text-stone-900">
                  <span>Code: {inviteCode || directInviteQuota?.invite_code || '••••••'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const code = inviteCode || directInviteQuota?.invite_code;
                      if (code) {
                        navigator.clipboard.writeText(code);
                        toast.success(`Team Code ${code} copied! Share with teammates to join.`);
                      }
                    }}
                    className="hover:text-amber-700 text-stone-600 transition-colors p-0.5 cursor-pointer"
                    title="Copy Team Code"
                  >
                    <Copy size={13} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('post_vacancy')}
                  className="px-3 py-1.5 rounded-lg bg-[#1B4332] text-white font-bold text-xs hover:bg-[#2D6A4F] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Briefcase size={13} /> Post Vacancy to Feed
                </button>

                <a
                  href="mailto:sales@sthitih.com?subject=Inquiry%20Regarding%20Direct%20Invite%20Quota"
                  className="px-3 py-1.5 rounded-lg bg-amber-700 text-white font-bold text-xs hover:bg-amber-800 transition-colors flex items-center gap-1.5"
                >
                  Contact Sales
                </a>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl border border-[#2D6A4F]/30 bg-emerald-50/70 text-[#1B4332] flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                {directInviteQuota?.free_direct_invites_remaining !== undefined
                  ? `${directInviteQuota.free_direct_invites_remaining} of ${directInviteQuota.free_direct_invites_total || 3} Free Direct Invites Available`
                  : '3 Free Direct Candidate Invites Available'}
              </span>
              {(inviteCode || directInviteQuota?.invite_code) && (
                <button
                  type="button"
                  onClick={() => {
                    const code = inviteCode || directInviteQuota?.invite_code;
                    if (code) {
                      navigator.clipboard.writeText(code);
                      toast.success(`Team Code ${code} copied!`);
                    }
                  }}
                  className="text-stone-700 hover:text-stone-900 font-mono text-[11px] font-bold flex items-center gap-1 bg-white px-2 py-1 rounded border border-stone-200 cursor-pointer shadow-2xs"
                  title="Copy Team Code"
                >
                  <span>Code: {inviteCode || directInviteQuota?.invite_code}</span>
                  <Copy size={11} />
                </button>
              )}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#1B4332]">
              Student Institutional Email <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => {
                    setInviteEmail(e.target.value);
                    setVerificationError(null);
                    setVerifiedCandidate(null);
                  }}
                  placeholder="student.email@institution.edu"
                  className="w-full pl-10 pr-3 py-2.5 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border border-[#B8A790] font-mono"
                />
              </div>
              <button
                type="button"
                disabled={isVerifyingEmail || !inviteEmail.trim()}
                onClick={handleVerifyEmail}
                className="px-3.5 py-2.5 rounded-xl text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
                style={{ background: modalColors.gradientSuccess }}
              >
                {isVerifyingEmail ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={13} />
                    <span>Verify</span>
                  </>
                )}
              </button>
            </div>
            {verificationError && (
              <p className="text-xs text-red-700 font-semibold mt-1.5">{verificationError}</p>
            )}
          </div>

          {/* VERIFIED CANDIDATE PROFILE DOSSIER */}
          {verifiedCandidate && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-white border border-[#2D6A4F]/30 shadow-sm space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-[#2D6A4F]" />
                  <span className="text-xs font-extrabold uppercase text-[#1B4332] tracking-wider">
                    Verified Candidate
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold uppercase">
                  {verifiedCandidate.gender || 'Student'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 block">Name</span>
                  <strong className="text-gray-900 font-bold">{verifiedCandidate.name}</strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 block">Department</span>
                  <strong className="text-gray-900 font-bold">{verifiedCandidate.department || 'Computer Science'}</strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 block">Roll / ID</span>
                  <strong className="text-gray-900 font-mono">
                    {verifiedCandidate.roll_number || verifiedCandidate.student_id || 'N/A'}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 block">Institution</span>
                  <strong className="text-gray-900 truncate block">{verifiedCandidate.college_institution || 'Institution'}</strong>
                </div>
              </div>

              {Array.isArray(verifiedCandidate.skills || verifiedCandidate.technical_skills) && (verifiedCandidate.skills || verifiedCandidate.technical_skills).length > 0 && (
                <div className="pt-1.5 border-t border-[#D8CFBC]/50 flex flex-wrap gap-1">
                  {(verifiedCandidate.skills || verifiedCandidate.technical_skills).map((s: string, idx: number) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#D8CFBC] text-[#1B4332] text-[10px] font-bold">
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* PERSONAL MESSAGE */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#1B4332]">
              Personal Welcome Message
            </label>
            <textarea
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              placeholder="Add a warm welcome message for this candidate..."
              rows={3}
              className="w-full px-4 py-2.5 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border border-[#B8A790] resize-none"
            />
          </div>
        </div>
      ) : (
        /* VACANCY DETAILS */
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#1B4332]">
              Role Description & Expectations
            </label>
            <textarea
              value={vacancyDescription}
              onChange={(e) => setVacancyDescription(e.target.value)}
              placeholder="Describe what this teammate will build and contribute to the problem statement..."
              rows={4}
              className="w-full px-4 py-2.5 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border border-[#B8A790] resize-none"
            />
          </div>
        </div>
      )}
    </div>
  );

  return ReactDOM.createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* FROSTED BACKDROP */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-all"
        />

        {/* MODAL DIALOG CONTAINER */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-4xl bg-[#FAF9F6] rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col my-auto border"
          style={{ borderColor: modalColors.border, maxHeight: '92vh' }}
        >
          {/* HEADER */}
          <div
            className="px-5 sm:px-8 py-4 sm:py-5 border-b flex items-center justify-between shrink-0 bg-white"
            style={{ borderColor: modalColors.border }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                style={{ background: modalColors.gradientSuccess }}
              >
                <UserPlus size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold" style={{ color: modalColors.textPrimary }}>
                  Invite Members & Post Vacancies
                </h3>
                <p className="text-[11px] sm:text-xs" style={{ color: modalColors.textSecondary }}>
                  Team Capacity:{' '}
                  <strong style={{ color: modalColors.textPrimary }}>
                    {currentTeamSize} / {maxTeamSize} Members
                  </strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {/* CAPACITY WARNING IF REACHED */}
          {isMaxCapacityReached && (
            <div className="mx-4 sm:mx-8 mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-300 flex items-center gap-2.5 text-xs text-amber-900 font-medium shrink-0">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Maximum Capacity Reached:</strong> This team has reached the maximum limit of {maxTeamSize} members.
              </span>
            </div>
          )}

          {/* ═══════════════ MOBILE 2-STEP FORM FLOW (VISIBLE ON < md) ═══════════════ */}
          <div className="md:hidden flex flex-col flex-1 overflow-hidden min-h-0">
            {/* Mobile Step Progress Indicator */}
            <div className="px-4 py-2.5 bg-stone-100 border-b border-stone-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  mobileStep === 1 ? 'bg-[#1B4332] text-white' : 'bg-emerald-200 text-emerald-900'
                }`}>
                  1
                </span>
                <span className={`text-[11px] font-black ${mobileStep === 1 ? 'text-stone-900' : 'text-stone-500'}`}>
                  Role & Mode
                </span>
                <span className="text-stone-300">→</span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  mobileStep === 2 ? 'bg-[#1B4332] text-white' : 'bg-stone-200 text-stone-600'
                }`}>
                  2
                </span>
                <span className={`text-[11px] font-black ${mobileStep === 2 ? 'text-stone-900' : 'text-stone-500'}`}>
                  {activeTab === 'direct_invite' ? 'Candidate Email' : 'Role Details'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-stone-500">Step {mobileStep} of 2</span>
            </div>

            {/* Mobile Step Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
              {mobileStep === 1 ? (
                renderStep1Fields()
              ) : (
                <div className="p-4 rounded-2xl bg-[#BFB09C] border border-[#B8A790]">
                  {renderStep2Fields()}
                </div>
              )}
            </div>

            {/* Mobile Step Footer */}
            <div
              className="px-4 py-3.5 border-t flex gap-2.5 shrink-0 bg-white"
              style={{ borderColor: modalColors.border }}
            >
              {mobileStep === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2.5 px-3 text-xs font-bold rounded-xl border border-[#B8A790] text-stone-600 hover:bg-stone-50 text-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleMobileNext}
                    className="flex-1 py-2.5 px-3 text-xs font-bold rounded-xl text-white shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ background: modalColors.gradientSuccess }}
                  >
                    <span>Next: Details</span>
                    <ArrowRight size={13} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setMobileStep(1)}
                    className="flex-1 py-2.5 px-3 text-xs font-bold rounded-xl border border-[#B8A790] text-stone-700 hover:bg-stone-50 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft size={13} />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting || (activeTab === 'direct_invite' && (!verifiedCandidate || isMaxCapacityReached || directInviteQuota?.is_exhausted))}
                    className="flex-[2] py-2.5 px-3 text-xs font-bold rounded-xl text-white shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ background: modalColors.gradientSuccess }}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                        <span>Sending...</span>
                      </>
                    ) : activeTab === 'direct_invite' ? (
                      directInviteQuota?.is_exhausted ? (
                        <>
                          <AlertTriangle size={13} />
                          <span>Quota Exhausted</span>
                        </>
                      ) : (
                        <>
                          <Send size={13} />
                          <span>Send Invitation</span>
                        </>
                      )
                    ) : (
                      <>
                        <Briefcase size={13} />
                        <span>Publish Vacancy</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* ═══════════════ DESKTOP TWO-COLUMN LAYOUT (VISIBLE ON >= md) ═══════════════ */}
          <div className="hidden md:flex flex-1 flex-row overflow-hidden min-h-0 bg-[#FAF9F6]">
            {/* LEFT COLUMN: Role & Action Mode Selection */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin">
              {renderStep1Fields()}
            </div>

            {/* RIGHT COLUMN: Sand Beige Panel matching inviteModal.tsx */}
            <div
              className="w-[45%] border-l overflow-y-auto p-8 space-y-6 shrink-0 bg-[#BFB09C]"
              style={{ borderColor: modalColors.border }}
            >
              {renderStep2Fields()}
            </div>
          </div>

          {/* DESKTOP FOOTER (VISIBLE ON >= md) */}
          <div
            className="hidden md:flex px-8 py-5 border-t gap-3 shrink-0 bg-white"
            style={{ borderColor: modalColors.border }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-3 text-xs font-bold rounded-xl transition-all border cursor-pointer hover:bg-gray-50 text-center"
              style={{
                backgroundColor: 'transparent',
                color: modalColors.textSecondary,
                borderColor: modalColors.border,
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || (activeTab === 'direct_invite' && (!verifiedCandidate || isMaxCapacityReached || directInviteQuota?.is_exhausted))}
              className="flex-1 px-4 py-3 text-xs font-bold rounded-xl transition-all text-white shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              style={{ background: modalColors.gradientSuccess }}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                  <span>Processing...</span>
                </>
              ) : activeTab === 'direct_invite' ? (
                directInviteQuota?.is_exhausted ? (
                  <>
                    <AlertTriangle size={13} />
                    <span>Quota Exhausted (Use Team Code)</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>Send Invitation</span>
                  </>
                )
              ) : (
                <>
                  <Briefcase size={13} />
                  <span>Publish Vacancy</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

export default RoleVacancyInviteModal;
