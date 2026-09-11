import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { Event } from '@/types';
import Layout from '@/components/layout';
import { toast } from '@/utils/toast';
import { motion } from 'framer-motion';
import { emitRealtimeEvent } from '@/utils/realtimeSync';
import {
  ArrowRight, ArrowLeft, Check, CheckCircle2,
  Trash2, Plus, GraduationCap,
  Target, AlertCircle, Search, Users
} from 'lucide-react';

export interface VerifiedStudentMember {
  id?: string;
  teamMemberId?: string;
  iamUserId?: string;
  name: string;
  email: string;
  studentId?: string;
  department?: string;
  role: string;
}

export interface VerifiedMentor {
  id?: string;
  name: string;
  email: string;
  empCode?: string;
  department?: string;
  mentorType: 'faculty' | 'industry';
}

const STEPS = [
  { id: 1, label: 'Team Charter & Problem Statement' },
  { id: 2, label: 'Mentorship & Member Onboarding' },
];

export const CreateTeamPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();
  const [searchParams] = useSearchParams();
  const selectedPsIdFromUrl = searchParams.get('selectedPsId');
  const auth = useAuth();
  const user: any = auth.user;

  const [event, setEvent] = useState<Event | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  // ───────────────── STEP 1 STATE ─────────────────
  const [name, setName] = useState<string>('');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [bio, setBio] = useState<string>('');
  const [selectedPS, setSelectedPS] = useState<any | null>(null);

  // ───────────────── STEP 2 STATE ─────────────────
  // Student Member Verification & Adding
  const [studentEmailInput, setStudentEmailInput] = useState<string>('');
  const [verifyingStudent, setVerifyingStudent] = useState<boolean>(false);
  const [verifiedStudentResult, setVerifiedStudentResult] = useState<any | null>(null);
  const [studentRole, setStudentRole] = useState<string>('Developer');
  const [studentError, setStudentError] = useState<string | null>(null);
  const [addedMembers, setAddedMembers] = useState<VerifiedStudentMember[]>([]);

  // Mentor Verification & Adding
  const [mentorEmailInput, setMentorEmailInput] = useState<string>('');
  const [verifyingMentor, setVerifyingMentor] = useState<boolean>(false);
  const [verifiedMentorResult, setVerifiedMentorResult] = useState<any | null>(null);
  const [mentorType, setMentorType] = useState<'faculty' | 'industry'>('faculty');
  const [mentorError, setMentorError] = useState<string | null>(null);
  const [addedMentors, setAddedMentors] = useState<VerifiedMentor[]>([]);

  // Restore saved draft & selected problem statement
  useEffect(() => {
    if (!eventId) return;

    // Fetch event details
    EventService.getEventDetails(eventId).then((data) => {
      if (data) {
        let guidelines: any = data.guidelines;
        if (typeof guidelines === 'string') {
          try { guidelines = JSON.parse(guidelines); } catch { guidelines = {}; }
        }
        guidelines = guidelines || {};
        const minSize = Number(guidelines.min_team_size ?? guidelines.minTeamSize ?? data.min_team_size ?? 1);
        const maxSize = Number(guidelines.max_team_size ?? guidelines.maxTeamSize ?? data.max_team_size ?? 6);
        setEvent({
          ...data,
          guidelines,
          min_team_size: minSize,
          max_team_size: maxSize,
        });
      }
    });

    const isEdit = searchParams.get('mode') === 'edit';

    if (isEdit) {
      // In edit mode: fetch existing team and prefill all fields
      EventService.getMyTeam(eventId).then(async (myTeam) => {
        if (myTeam) {
          if (myTeam.name) setName(myTeam.name);
          if (myTeam.bio) setBio(myTeam.bio);
          if (myTeam.logo_url) setLogoUrl(myTeam.logo_url);

          // Problem statement prefill
          if (selectedPsIdFromUrl) {
            const allPs = await StudentProfileService.getProblemStatements(eventId).catch(() => []);
            const matched = (allPs || []).find((p: any) => String(p.id) === String(selectedPsIdFromUrl) || String(p.ps_id) === String(selectedPsIdFromUrl));
            if (matched) {
              setSelectedPS(matched);
            }
          } else if (myTeam.Challenge) {
            setSelectedPS(myTeam.Challenge);
          } else if (myTeam.challenge_id || myTeam.problem_statement_id || myTeam.ps_id) {
            const psId = myTeam.challenge_id || myTeam.problem_statement_id || myTeam.ps_id;
            const allPs = await StudentProfileService.getProblemStatements(eventId).catch(() => []);
            const matched = (allPs || []).find((p: any) => String(p.id) === String(psId) || String(p.ps_id) === String(psId));
            if (matched) {
              setSelectedPS(matched);
            } else if (myTeam.ps_title || myTeam.project_title) {
              setSelectedPS({ id: psId, title: myTeam.ps_title || myTeam.project_title, description: myTeam.project_description });
            }
          } else if (myTeam.ps_title || myTeam.project_title) {
            setSelectedPS({ id: 'ps-selected', title: myTeam.ps_title || myTeam.project_title, description: myTeam.project_description });
          }

          // Existing Team Members (Step 2)
          const membersList = (
            (Array.isArray(myTeam.TeamMembers) && myTeam.TeamMembers.length > 0 ? myTeam.TeamMembers : null) ||
            (Array.isArray((myTeam as any).team_members) && (myTeam as any).team_members.length > 0 ? (myTeam as any).team_members : null) ||
            []
          );

          if (membersList.length > 0) {
            const leaderId = String(myTeam.leader_id || (myTeam as any).leader_iam_id || (myTeam as any).created_by || '').toLowerCase();
            const nonLeader = membersList.filter((m: any) => {
              const mId = String(m.iam_user_id || m.user_id || m.User?.id || m.id || '').toLowerCase();
              if (leaderId && mId === leaderId) return false;
              return !m.is_leader && m.role !== 'team_leader' && m.role !== 'leader';
            });
            const mappedMembers = nonLeader.map((m: any) => ({
              id: m.User?.id || m.iam_user_id || m.id,
              teamMemberId: m.id,
              iamUserId: m.iam_user_id || m.User?.id,
              name: m.User?.display_name || m.User?.name || m.display_name || m.name || 'Team Member',
              email: m.User?.email || m.email || '',
              department: m.User?.department || m.department || '',
              role: m.role || 'Member',
            }));
            setAddedMembers(mappedMembers);
          }

          // Existing Mentor (Step 2)
          if (myTeam.mentor_name || myTeam.mentor_email || myTeam.mentor_id || (myTeam as any).mentor) {
            setAddedMentors([{
              id: myTeam.mentor_id || (myTeam as any).mentor?.id,
              name: myTeam.mentor_name || (myTeam as any).mentor?.display_name || (myTeam as any).mentor?.name || 'Faculty Advisor',
              email: myTeam.mentor_email || (myTeam as any).mentor?.email || '',
              mentorType: 'faculty',
            }]);
          }
        }
      }).catch((err) => {
        console.warn('Failed to prefill existing team for editing:', err);
      });
    } else {
      // In create mode: Restore draft from sessionStorage if available
      try {
        const draftKey = `create_team_draft_${eventId}`;
        const savedDraft = sessionStorage.getItem(draftKey);
        if (savedDraft) {
          const parsed = JSON.parse(savedDraft);
          if (parsed.name) setName(parsed.name);
          if (parsed.logoUrl) setLogoUrl(parsed.logoUrl);
          if (parsed.bio) setBio(parsed.bio);
        }

        // Check selected PS in session or URL
        const psKey = `selected_ps_${eventId}`;
        const savedPS = sessionStorage.getItem(psKey);
        if (savedPS) {
          setSelectedPS(JSON.parse(savedPS));
        } else if (selectedPsIdFromUrl) {
          StudentProfileService.getProblemStatements(eventId).then((all) => {
            const matched = (all || []).find((p: any) => String(p.id) === String(selectedPsIdFromUrl));
            if (matched) setSelectedPS(matched);
          });
        }
      } catch (e) {
        console.warn('Notice in restoring draft:', e);
      }
    }
  }, [eventId, selectedPsIdFromUrl, searchParams]);

  // Save draft whenever step 1 fields change
  useEffect(() => {
    if (!eventId) return;
    try {
      const draftKey = `create_team_draft_${eventId}`;
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ name, logoUrl, bio })
      );
    } catch (e) {
      console.warn(e);
    }
  }, [eventId, name, logoUrl, bio]);

  const handleNavigateToPSSelection = () => {
    if (!eventId) return;
    const isEdit = searchParams.get('mode') === 'edit';
    navigate(`/events/${eventId}/problem-statements/select${isEdit ? '?mode=edit' : ''}`);
  };

  // ───────────────── STUDENT VERIFICATION HANDLER ─────────────────
  const handleVerifyStudent = async () => {
    if (!studentEmailInput.trim() || !eventId) {
      setStudentError('Please enter a student email address.');
      return;
    }
    setVerifyingStudent(true);
    setStudentError(null);
    setVerifiedStudentResult(null);
    try {
      const res = await EventService.verifyParticipantEmail(eventId, studentEmailInput.trim());
      if (res && res.exists && res.user) {
        // Prevent adding oneself
        if (user && user.email && user.email.toLowerCase() === res.user.email.toLowerCase()) {
          setStudentError('You are already the Team Leader for this team.');
          setVerifyingStudent(false);
          return;
        }
        // Prevent duplicate
        if (addedMembers.some((m) => m.email.toLowerCase() === res.user.email.toLowerCase())) {
          setStudentError('This student is already added to your team roster.');
          setVerifyingStudent(false);
          return;
        }
        setVerifiedStudentResult(res.user);
      } else {
        setStudentError(
          res?.message || 'Email not found in verified participant dataset uploaded by event organizers.'
        );
      }
    } catch {
      setStudentError('Failed to verify participant email.');
    } finally {
      setVerifyingStudent(false);
    }
  };

  const handleAddStudentMember = () => {
    if (!verifiedStudentResult) return;

    if (addedMembers.length >= 3) {
      toast.error('Direct Invite Quota: You have used your 3 free direct email invites. Additional teammates can join using your Team Code after creating your team!');
      return;
    }

    const maxTeamSize = Number(event?.guidelines?.max_team_size || (event as any)?.max_team_size || 6);
    if (1 + addedMembers.length >= maxTeamSize) {
      toast.error(`Cannot add member: Maximum team capacity of ${maxTeamSize} members reached.`);
      return;
    }

    if (!studentRole) {
      toast.error('Please assign a compulsory role to the student.');
      return;
    }

    const newMember: VerifiedStudentMember = {
      id: verifiedStudentResult.id,
      name: verifiedStudentResult.name,
      email: verifiedStudentResult.email,
      studentId: verifiedStudentResult.studentId,
      department: verifiedStudentResult.department,
      role: studentRole,
    };

    setAddedMembers([...addedMembers, newMember]);
    setStudentEmailInput('');
    setVerifiedStudentResult(null);
    setStudentError(null);
    setStudentRole('Developer');
    toast.success(`Added ${newMember.name} as ${newMember.role}!`);
  };

  const handleRemoveStudentMember = async (target: VerifiedStudentMember | string) => {
    const isEdit = searchParams.get('mode') === 'edit';
    const memberToRemove = typeof target === 'string'
      ? addedMembers.find(m => (m.email && m.email.toLowerCase() === target.toLowerCase()) || m.id === target || m.teamMemberId === target)
      : target;

    if (!memberToRemove) return;

    const targetId = memberToRemove.teamMemberId || memberToRemove.id || memberToRemove.iamUserId;
    const targetEmail = (memberToRemove.email || '').trim().toLowerCase();

    if (isEdit && eventId) {
      try {
        const myTeam = await EventService.getMyTeam(eventId);
        if (myTeam?.id) {
          const membersList = (myTeam.TeamMembers || (myTeam as any).team_members || (myTeam as any).members || []);
          const existing = membersList.find((m: any) => {
            if (targetId && (m.id === targetId || m.iam_user_id === targetId || m.User?.id === targetId)) {
              return true;
            }
            if (targetEmail && (
              (m.User?.email && m.User.email.toLowerCase() === targetEmail) ||
              (m.email && m.email.toLowerCase() === targetEmail)
            )) {
              return true;
            }
            return false;
          });
          if (existing) {
            const deleteId = existing.id || existing.iam_user_id || targetId;
            await EventService.removeTeamMember(myTeam.id, deleteId);
            toast.success(`Removed ${memberToRemove.name || 'Member'} from team roster.`);
          }
        }
      } catch (err: any) {
        console.warn('Notice removing member during team edit:', err);
      }
    }

    setAddedMembers((prev) => prev.filter((m) => {
      if (targetId && (m.teamMemberId || m.id || m.iamUserId)) {
        const mId = m.teamMemberId || m.id || m.iamUserId;
        if (mId === targetId) return false;
      } else if (targetEmail && m.email) {
        if (m.email.trim().toLowerCase() === targetEmail) return false;
      } else if (m === memberToRemove) {
        return false;
      }
      return true;
    }));
  };

  // ───────────────── MENTOR VERIFICATION HANDLER ─────────────────
  const handleVerifyMentor = async () => {
    if (!mentorEmailInput.trim() || !eventId) {
      setMentorError('Please enter a mentor/faculty email address.');
      return;
    }
    setVerifyingMentor(true);
    setMentorError(null);
    setVerifiedMentorResult(null);
    try {
      const res = await EventService.verifyMentorEmail(eventId, mentorEmailInput.trim());
      if (res && res.exists && res.user) {
        if (addedMentors.some((m) => m.email.toLowerCase() === res.user.email.toLowerCase())) {
          setMentorError('This mentor is already attached to your team.');
          setVerifyingMentor(false);
          return;
        }
        setVerifiedMentorResult(res.user);
        if (res.user.mentorType) {
          setMentorType(res.user.mentorType);
        }
      } else {
        setMentorError(
          res?.message || 'Email not found in verified faculty/mentor dataset for this event.'
        );
      }
    } catch {
      setMentorError('Failed to verify mentor email.');
    } finally {
      setVerifyingMentor(false);
    }
  };

  const handleAddMentor = () => {
    if (!verifiedMentorResult) return;

    const newMentor: VerifiedMentor = {
      id: verifiedMentorResult.id,
      name: verifiedMentorResult.name,
      email: verifiedMentorResult.email,
      empCode: verifiedMentorResult.empCode,
      department: verifiedMentorResult.department,
      mentorType: mentorType,
    };

    setAddedMentors([...addedMentors, newMentor]);
    setMentorEmailInput('');
    setVerifiedMentorResult(null);
    setMentorError(null);
    toast.success(`Added ${newMentor.name} as ${newMentor.mentorType === 'faculty' ? 'Faculty Mentor' : 'Industry Mentor'}!`);
  };

  const handleRemoveMentor = async (emailToRemove: string) => {
    const isEdit = searchParams.get('mode') === 'edit';
    if (isEdit && eventId) {
      try {
        const myTeam = await EventService.getMyTeam(eventId);
        if (myTeam?.id) {
          await EventService.removeMentor(myTeam.id);
          toast.success('Removed mentor from team.');
        }
      } catch (err: any) {
        console.warn('Notice removing mentor during team edit:', err);
      }
    }
    setAddedMentors(addedMentors.filter((m) => m.email.toLowerCase() !== emailToRemove.toLowerCase()));
  };

  // ───────────────── SUBMIT TEAM CREATION ─────────────────
  const handleCreateTeam = async () => {
    if (!name.trim()) {
      toast.error('Team Name is required.');
      setCurrentStep(1);
      return;
    }
    if (!eventId) return;

    setLoading(true);
    try {
      const isEdit = searchParams.get('mode') === 'edit';
      if (isEdit) {
        const myTeam = await EventService.getMyTeam(eventId);
        if (myTeam?.id) {
          await EventService.updateTeamProfile(myTeam.id, {
            name: name.trim(),
            bio: bio.trim(),
            logo_url: logoUrl.trim() || undefined,
          });
          if (selectedPS?.id) {
            await EventService.updateTeamProblemStatement(eventId, myTeam.id, selectedPS.id, selectedPS.title || selectedPS.name);
          }

          // If new members were added during edit mode:
          const existingMembersList: any[] = (myTeam.TeamMembers || (myTeam as any).team_members || (myTeam as any).members || []);
          if (Array.isArray(addedMembers) && addedMembers.length > 0) {
            const existingMemberEmails = new Set(
              existingMembersList.map((m: any) => (m.User?.email || m.email || '').toLowerCase())
            );
            for (const m of addedMembers) {
              if (m.email && !existingMemberEmails.has(m.email.toLowerCase())) {
                try {
                  await EventService.sendCandidateInvite(eventId, {
                    teamId: myTeam.id,
                    candidateEmail: m.email,
                    candidateName: m.name,
                    roleTitle: m.role || 'Member',
                    message: `Invitation to join Team "${name.trim()}" as ${m.role || 'Member'}`,
                  });
                } catch (inviteErr) {
                  console.warn('Failed to invite member during team edit:', inviteErr);
                }
              }
            }
          }

          // If a mentor was added during edit mode:
          if (Array.isArray(addedMentors) && addedMentors.length > 0) {
            const currentMentorEmail = (myTeam.mentor_email || (myTeam as any).mentor?.email || '').toLowerCase();
            for (const mentor of addedMentors) {
              if (mentor.email && mentor.email.toLowerCase() !== currentMentorEmail) {
                try {
                  await EventService.sendMentorInvite(eventId, {
                    teamId: myTeam.id,
                    mentorEmail: mentor.email,
                    mentorName: mentor.name,
                    message: `Team "${name.trim()}" has invited you as Faculty Advisor.`,
                  });
                } catch (mentorErr) {
                  console.warn('Failed to invite mentor during team edit:', mentorErr);
                }
              }
            }
          } else if (addedMentors.length === 0 && (myTeam.mentor_id || myTeam.mentor_email)) {
            await EventService.removeMentor(myTeam.id).catch(() => {});
          }

          // Sync removed members during edit mode:
          // SAFETY GUARD: Only sync deletions if addedMembers has items.
          // NEVER wipe out existing members if addedMembers was empty due to a prefill glitch!
          const nonLeaderExisting = existingMembersList.filter((m: any) => !m.is_leader && m.role !== 'team_leader' && m.role !== 'leader');
          if (nonLeaderExisting.length > 0 && addedMembers.length === 0) {
            console.warn('Safety guard: preserving existing roster members since addedMembers was empty.');
          } else if (addedMembers.length > 0) {
            const keptIds = new Set(
              addedMembers
                .map(m => m.teamMemberId || m.id || m.iamUserId)
                .filter(Boolean)
            );
            const keptEmails = new Set(
              addedMembers
                .map(m => (m.email || '').trim().toLowerCase())
                .filter(Boolean)
            );

            for (const existing of existingMembersList) {
              const isLeader = existing.is_leader || existing.role === 'team_leader' || existing.role === 'leader';
              if (isLeader) continue;

              const existingId = existing.id;
              const existingIamId = existing.iam_user_id || existing.User?.id;
              const existingEmail = (existing.User?.email || existing.email || '').trim().toLowerCase();

              const isKeptById = Boolean(
                (existingId && keptIds.has(existingId)) ||
                (existingIamId && keptIds.has(existingIamId))
              );
              const isKeptByEmail = Boolean(existingEmail && keptEmails.has(existingEmail));

              if (!isKeptById && !isKeptByEmail) {
                await EventService.removeTeamMember(myTeam.id, existingId || existingIamId).catch(() => {});
              }
            }
          }

          EventService.clearCache();
          emitRealtimeEvent({
            type: 'team:updated',
            eventId,
            teamId: myTeam.id,
          });

          toast.success('Team details updated successfully!');
          navigate(`/events/${eventId}/team-settings`);
          return;
        }
      }

      const facultyMentors = addedMentors.filter((m) => m.mentorType === 'faculty');
      const industryMentors = addedMentors.filter((m) => m.mentorType === 'industry');

      const payload = {
        name: name.trim(),
        logo_url: logoUrl.trim() || null,
        bio: bio.trim() || null,
        challenge_id: selectedPS?.id || null,
        faculty_mentor_email: facultyMentors[0]?.email || null,
        faculty_mentor_name: facultyMentors[0]?.name || null,
        industry_mentor_email: industryMentors[0]?.email || null,
        industry_mentor_name: industryMentors[0]?.name || null,
        role_invites: addedMembers.map((m) => ({
          role_title: m.role,
          name: m.name,
          email: m.email,
          action_type: 'invite_email',
        })),
      };

      await StudentProfileService.createTeamWithPS(eventId, payload);
      
      // Clean draft
      try {
        sessionStorage.removeItem(`create_team_draft_${eventId}`);
        sessionStorage.removeItem(`selected_ps_${eventId}`);
      } catch (e) {
        console.warn(e);
      }

      toast.success('Team Charter Created & Initialized Successfully!');
      navigate(`/events/${eventId}/team-settings`);
    } catch (err: any) {
      console.error('Failed to create team:', err);
      const errorField = err?.response?.data?.error;
      const errorMsg =
        (typeof errorField === 'string' ? errorField : errorField?.message) ||
        (typeof err?.response?.data?.message === 'string' ? err.response.data.message : undefined) ||
        (typeof err?.message === 'string' ? err.message : undefined) ||
        'Failed to create team. Please try again.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Fixed progress calculation: 50% for Step 1, 100% for Step 2
  const completionPct = currentStep === 1 ? (name.trim() ? 50 : 25) : 100;

  // Exact CSS tokens matching Event Form
  const fieldLabelCls = "w-full md:w-56 shrink-0 text-xs font-black text-[#1B4332]/85 uppercase tracking-wider md:pt-3.5";
  const fieldInputCls = "w-full px-5 py-3.5 text-xs md:text-sm font-semibold rounded-2xl border border-[#B8A790]/40 bg-white focus:border-[#2D6A4F] focus:ring-2 focus:ring-[#2D6A4F]/10 outline-none transition-all text-gray-900 shadow-xs placeholder:text-gray-400";

  return (
    <Layout>
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5 bg-[#FBF9F5] font-sans">
        
        {/* ═══════ FIXED CONTAINER (MATCHING EVENT CREATION FORM) ═══════ */}
        <div className="w-full lg:h-[calc(100vh-130px)] rounded-3xl border border-[#B8A790]/50 shadow-xl overflow-hidden flex flex-col lg:flex-row bg-[#F5F0E9] select-none">
          
          {/* ═══════ LEFT PANEL — FIXED STEPPER SIDEBAR ═══════ */}
          <div 
            className="w-full lg:w-[360px] xl:w-[380px] h-full border-b lg:border-b-0 lg:border-r border-[#B8A790]/35 flex flex-col shrink-0 overflow-y-auto justify-between"
            style={{ background: 'linear-gradient(180deg, #BFB09C 0%, #B0A18E 100%)' }}
          >
            <div className="p-5 lg:p-6 space-y-6">
              {/* Header */}
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-[#1B4332] mb-1">
                  {searchParams.get('mode') === 'edit' ? 'EDIT TEAM CHARTER' : 'TEAM SETUP WIZARD'}
                </h3>
                <p className="text-[11px] text-[#1B4332]/75 font-semibold leading-relaxed">
                  {searchParams.get('mode') === 'edit'
                    ? 'Update your team identity, problem statement, and roster.'
                    : '2-step team charter initialization & governance setup.'}
                </p>
              </div>

              {/* Predictable Progress Bar (50% / 100%) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B4332]/70">
                    STEP {currentStep} OF 2
                  </span>
                  <span className="text-[11px] font-black text-[#2D6A4F]">
                    {completionPct}%
                  </span>
                </div>
                <div className="w-full bg-[#A39480] h-2 rounded-full overflow-hidden border border-[#B8A790]">
                  <motion.div
                    className="bg-[#2D6A4F] h-full rounded-full"
                    initial={{ width: '50%' }}
                    animate={{ width: `${completionPct}%` }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  />
                </div>
              </div>

              {/* 2 Vertical Steps */}
              <div className="flex flex-col gap-2.5 sm:gap-3">
                {STEPS.map((step) => {
                  const stepNum = step.id;
                  const isActive = currentStep === stepNum;
                  const isDone = stepNum < currentStep || (stepNum === 1 && name.trim().length > 0);

                  return (
                    <button
                      key={stepNum}
                      type="button"
                      onClick={() => {
                        if (stepNum === 2 && !name.trim()) {
                          toast.error('Please enter a team name first.');
                          return;
                        }
                        setCurrentStep(stepNum);
                      }}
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
                        {isDone && !isActive ? <Check className="w-4 h-4 stroke-[3]" /> : stepNum}
                      </div>

                      <div className="flex-1 min-w-0">
                        <span
                          className={`text-[9px] font-black uppercase tracking-wider block leading-none mb-1 ${
                            isActive ? 'text-[#1B4332]' : isDone ? 'text-[#2D6A4F]' : 'text-[#1B4332]/50'
                          }`}
                        >
                          STEP {stepNum} {isDone && !isActive && <span className="ml-1 text-[8px] bg-emerald-100 text-emerald-900 px-1.5 py-0.5 rounded-full font-black">DONE</span>}
                        </span>
                        <p
                          className={`text-xs sm:text-[13px] font-black leading-snug ${
                            isActive ? 'text-[#1B4332]' : isDone ? 'text-[#2D6A4F]/90' : 'text-[#1B4332]/65'
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ═══════ AUTOFETCHED TEAM LEADER PROFILE CARD ═══════ */}
            <div className="p-5 lg:p-6 border-t border-[#B8A790]/40 bg-white/60 backdrop-blur-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#8B5A2B] block">
                  TEAM LEADER PROFILE
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#1B4332] text-white font-black text-[9px] uppercase tracking-wider">
                  LEADER
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-black text-stone-900 truncate">
                  {user?.display_name || user?.name || 'Authorized Student'}
                </h4>
                <p className="text-xs font-mono font-bold text-[#1B4332] truncate">
                  {user?.email || 'student@institution.edu'}
                </p>
                {(user?.student_id || user?.username || user?.id) && (
                  <p className="text-[11px] font-mono text-stone-500 truncate">
                    ID: {user?.student_id || user?.username || String(user?.id).slice(0, 12)}
                  </p>
                )}
                {user?.department && (
                  <p className="text-[10px] font-semibold text-stone-600 truncate">
                    {user.department}
                  </p>
                )}
              </div>

              {event && (
                <div className="pt-2 border-t border-[#D8CFBC]/60 flex items-center justify-between text-[10px] font-bold text-stone-600">
                  <span className="truncate">{event.name}</span>
                  <span className="shrink-0 font-mono text-[#8B5A2B]">
                    {event.min_team_size || 2}–{event.max_team_size || 6} Members
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ═══════ RIGHT PANEL — DYNAMIC MULTI-STEP FORM ═══════ */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#F5F0E9] relative">
            
            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6">

              {/* ═══════════════ STEP 1: TEAM CHARTER & PROBLEM STATEMENT ═══════════════ */}
              {currentStep === 1 && (
                <div className="space-y-6 max-w-3xl">
                  
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-[#1B4332] tracking-tight">
                      {searchParams.get('mode') === 'edit'
                        ? 'Step 1: Edit Team Charter & Problem Statement'
                        : 'Step 1: Team Charter & Problem Statement'}
                    </h2>
                    <p className="text-xs text-stone-600 font-semibold mt-1">
                      {searchParams.get('mode') === 'edit'
                        ? 'Modify your team identity and review or switch your problem statement.'
                        : 'Set up your team identity and lock your objective.'}
                    </p>
                  </div>

                  {/* Team Name */}
                  <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-6 pt-2">
                    <label className={fieldLabelCls}>
                      Team Name <span className="text-red-500">*</span>
                    </label>
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Quantum Innovators"
                        className={fieldInputCls}
                        required
                        autoFocus
                      />
                      <span className="text-[11px] text-stone-500 font-medium block">
                        Choose a distinct, professional team identity.
                      </span>
                    </div>
                  </div>

                  {/* Team Logo URL (Optional) */}
                  <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-6">
                    <label className={fieldLabelCls}>
                      Team Logo <span className="text-stone-400 font-normal lowercase">(optional)</span>
                    </label>
                    <div className="flex-1 space-y-1">
                      <input
                        type="url"
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        placeholder="https://example.com/logo.png"
                        className={fieldInputCls}
                      />
                      <span className="text-[11px] text-stone-500 font-medium block">
                        Provide an optional public image URL for your team emblem.
                      </span>
                    </div>
                  </div>

                  {/* Bio / Aim & Scope (Optional) */}
                  <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-6">
                    <label className={fieldLabelCls}>
                      Team Bio & Scope <span className="text-stone-400 font-normal lowercase">(optional)</span>
                    </label>
                    <div className="flex-1 space-y-1">
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Briefly describe your team's focus, mission, or target architecture..."
                        className={`${fieldInputCls} resize-none leading-relaxed`}
                      />
                    </div>
                  </div>

                  {/* Problem Statement Selection Section */}
                  <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-6 pt-2">
                    <label className={fieldLabelCls}>
                      Problem Statement
                    </label>
                    <div className="flex-1 space-y-3">
                      
                      {selectedPS ? (
                        <div className="p-5 rounded-2xl bg-white border-2 border-[#1B4332] shadow-xs space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-xs text-[#1B4332] bg-[#E2ECE9] px-2.5 py-0.5 rounded border border-[#1B4332]/20">
                                {selectedPS.ps_id || selectedPS.code || 'CHALLENGE'}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-[#D8CFBC] text-[10px] font-bold text-[#8B5A2B]">
                                {selectedPS.domain || selectedPS.category || 'General Track'}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={handleNavigateToPSSelection}
                              className="text-xs font-black text-[#1B4332] hover:underline cursor-pointer"
                            >
                              Change Problem Statement
                            </button>
                          </div>

                          <div>
                            <h4 className="text-sm font-black text-stone-900 break-words [overflow-wrap:anywhere]">
                              {selectedPS.title || selectedPS.name}
                            </h4>
                            <p className="text-xs text-stone-600 font-medium line-clamp-2 mt-1 leading-relaxed">
                              {selectedPS.description || 'Verified event challenge.'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 rounded-2xl bg-white border border-[#D8CFBC] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="space-y-0.5 text-center sm:text-left">
                            <div className="flex items-center gap-1.5 justify-center sm:justify-start">
                              <Target className="w-4 h-4 text-[#8B5A2B]" />
                              <h4 className="text-xs font-black text-stone-800 uppercase tracking-wider">
                                No Problem Statement Selected Yet
                              </h4>
                            </div>
                            <p className="text-xs text-stone-500 font-medium">
                              Select from the verified problem statements uploaded by event organizers.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={handleNavigateToPSSelection}
                            className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-xs transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
                          >
                            <Target className="w-3.5 h-3.5" />
                            <span>View Problem Statements</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                    </div>
                  </div>

                </div>
              )}

              {/* ═══════════════ STEP 2: MENTORSHIP & MEMBER ONBOARDING ═══════════════ */}
              {currentStep === 2 && (
                <div className="space-y-6 max-w-3xl">
                  
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-[#1B4332] tracking-tight">
                      Step 2: Mentorship & Member Onboarding
                    </h2>
                    <p className="text-xs text-stone-600 font-semibold mt-1">
                      Onboard verified students and mentors from the official institution dataset.
                    </p>
                  </div>

                  {/* Warning & Optional Banner */}
                  <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-950 space-y-1 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                      <h4 className="text-xs font-black uppercase tracking-wider">
                        Roster Onboarding Notice
                      </h4>
                    </div>
                    <p className="text-xs font-medium text-amber-900 leading-relaxed">
                      You can either invite mentors and teammates now or complete this activity later. 
                      <strong className="block font-black mt-0.5">
                        ⚠️ Note: Until and unless you fulfill all the mentioned criterias, your team will remain in an incomplete state and cannot participate in final submissions.
                      </strong>
                    </p>
                  </div>

                  {/* ──────── 1. STUDENT TEAM MEMBERS SECTION ──────── */}
                  <div className="p-6 rounded-3xl bg-white border border-[#D8CFBC] shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-[#D8CFBC]/60 pb-3">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#1B4332]" />
                        <h3 className="text-xs font-black uppercase text-[#1B4332] tracking-wider">
                          Invite Student Teammates
                        </h3>
                      </div>
                      <span className="text-[10px] font-bold text-stone-500">
                        {addedMembers.length} Added
                      </span>
                    </div>

                    {/* Direct Invite Limit Notice */}
                    <div className="p-3 rounded-xl border border-stone-200 bg-stone-50 text-stone-700 text-xs flex items-center justify-between">
                      <span className="font-medium text-[11px] leading-tight">
                        💡 <strong>Direct Invite Quota:</strong> 3 free direct email invites included. Additional members can join using your Team Code after creation.
                      </span>
                      <span className="font-bold text-[10px] px-2 py-0.5 rounded bg-stone-200 text-stone-800 shrink-0 ml-2">
                        {`${Math.min(addedMembers.length, 3)}/3 Used`}
                      </span>
                    </div>

                    {/* Email Verification Box */}
                    <div className="space-y-3">
                      <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider">
                        Student Institutional Email
                      </label>
                      
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={studentEmailInput}
                          onChange={(e) => {
                            setStudentEmailInput(e.target.value);
                            setVerifiedStudentResult(null);
                            setStudentError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleVerifyStudent();
                            }
                          }}
                          placeholder="student@institution.edu"
                          className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-medium text-stone-900 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                        />

                        <button
                          type="button"
                          disabled={verifyingStudent || !studentEmailInput.trim()}
                          onClick={handleVerifyStudent}
                          className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>{verifyingStudent ? 'Checking...' : 'Verify Email'}</span>
                        </button>
                      </div>

                      {studentError && (
                        <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                          {studentError}
                        </p>
                      )}

                      {/* Verified Student Card & Compulsory Role Dropdown */}
                      {verifiedStudentResult && (
                        <div className="p-4 rounded-2xl bg-[#E2ECE9] border border-[#1B4332]/30 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="px-2 py-0.5 rounded bg-[#1B4332] text-white text-[9px] font-black uppercase">
                                ✓ Verified Student
                              </span>
                              <h4 className="text-sm font-black text-stone-900">
                                {verifiedStudentResult.name}
                              </h4>
                              <p className="text-xs font-mono text-[#1B4332]">
                                {verifiedStudentResult.email}
                              </p>
                              {verifiedStudentResult.department && (
                                <p className="text-[11px] font-semibold text-stone-600">
                                  {verifiedStudentResult.department}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Compulsory Role Selection */}
                          <div className="pt-2 border-t border-[#1B4332]/20 flex flex-col sm:flex-row sm:items-center gap-3">
                            <label className="text-xs font-black text-stone-800 uppercase tracking-wider shrink-0">
                              Teammate Role <span className="text-red-500">*</span>
                            </label>
                            
                            <input
                              type="text"
                              value={studentRole}
                              onChange={(e) => setStudentRole(e.target.value)}
                              placeholder="e.g. Lead Frontend Developer, AI Specialist, UI Designer..."
                              className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-[#1B4332]/40 bg-white font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25"
                              required
                            />

                            <button
                              type="button"
                              onClick={handleAddStudentMember}
                              className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black uppercase tracking-wider hover:bg-[#2D6A4F] cursor-pointer shrink-0 flex items-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Team</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* List of Added Teammates */}
                      {addedMembers.length > 0 && (
                        <div className="pt-2 space-y-2">
                          <span className="text-[10px] font-black uppercase text-stone-500 tracking-wider block">
                            Added Teammates ({addedMembers.length})
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {addedMembers.map((m, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <h5 className="text-xs font-black text-stone-900 truncate">
                                    {m.name}
                                  </h5>
                                  <span className="text-[10px] font-black uppercase text-[#1B4332] bg-[#E2ECE9] px-1.5 py-0.5 rounded">
                                    {m.role}
                                  </span>
                                  <p className="text-[10px] font-mono text-stone-500 truncate mt-0.5">
                                    {m.email}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveStudentMember(m)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  </div>

                  {/* ──────── 2. MENTORS SECTION (FACULTY OR INDUSTRY) ──────── */}
                  <div className="p-6 rounded-3xl bg-white border border-[#D8CFBC] shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-[#D8CFBC]/60 pb-3">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-[#8B5A2B]" />
                        <h3 className="text-xs font-black uppercase text-[#1B4332] tracking-wider">
                          Onboard Mentors (Faculty or Industry)
                        </h3>
                      </div>
                      <span className="text-[10px] font-bold text-stone-500">
                        {addedMentors.length} Added
                      </span>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider">
                        Mentor Institutional Email
                      </label>

                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={mentorEmailInput}
                          onChange={(e) => {
                            setMentorEmailInput(e.target.value);
                            setVerifiedMentorResult(null);
                            setMentorError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleVerifyMentor();
                            }
                          }}
                          placeholder="mentor@institution.edu"
                          className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF6F0] font-medium text-stone-900 focus:bg-white focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                        />

                        <button
                          type="button"
                          disabled={verifyingMentor || !mentorEmailInput.trim()}
                          onClick={handleVerifyMentor}
                          className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>{verifyingMentor ? 'Checking...' : 'Verify Email'}</span>
                        </button>
                      </div>

                      {mentorError && (
                        <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                          {mentorError}
                        </p>
                      )}

                      {/* Verified Mentor Card & Compulsory Role Selector */}
                      {verifiedMentorResult && (
                        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300/60 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="px-2 py-0.5 rounded bg-[#8B5A2B] text-white text-[9px] font-black uppercase">
                                ✓ Verified Advisor
                              </span>
                              <h4 className="text-sm font-black text-stone-900">
                                {verifiedMentorResult.name}
                              </h4>
                              <p className="text-xs font-mono text-[#8B5A2B]">
                                {verifiedMentorResult.email}
                              </p>
                            </div>
                          </div>

                          {/* Compulsory Mentor Role Selection */}
                          <div className="pt-2 border-t border-amber-200 flex flex-col sm:flex-row sm:items-center gap-3">
                            <label className="text-xs font-black text-stone-800 uppercase tracking-wider shrink-0">
                              Mentor Role <span className="text-red-500">*</span>
                            </label>

                            <select
                              value={mentorType}
                              onChange={(e) => setMentorType(e.target.value as 'faculty' | 'industry')}
                              className="flex-1 px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white font-bold text-stone-800 focus:outline-none"
                              required
                            >
                              <option value="faculty">Faculty Mentor (Academic Advisory)</option>
                              <option value="industry">Industry Mentor (Corporate / Technical)</option>
                            </select>

                            <button
                              type="button"
                              onClick={handleAddMentor}
                              className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black uppercase tracking-wider hover:bg-[#2D6A4F] cursor-pointer shrink-0 flex items-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Mentor</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* List of Added Mentors */}
                      {addedMentors.length > 0 && (
                        <div className="pt-2 space-y-2">
                          <span className="text-[10px] font-black uppercase text-stone-500 tracking-wider block">
                            Added Mentors ({addedMentors.length})
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {addedMentors.map((m, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <h5 className="text-xs font-black text-stone-900 truncate">
                                    {m.name}
                                  </h5>
                                  <span className="text-[10px] font-black uppercase text-[#8B5A2B] bg-amber-100 px-1.5 py-0.5 rounded">
                                    {m.mentorType === 'faculty' ? 'Faculty Mentor' : 'Industry Mentor'}
                                  </span>
                                  <p className="text-[10px] font-mono text-stone-500 truncate mt-0.5">
                                    {m.email}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveMentor(m.email)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  </div>

                </div>
              )}

            </div>

            {/* ═══════ FIXED FOOTER WITH ACTION BUTTONS ═══════ */}
            <div className="p-4 lg:p-6 border-t border-[#B8A790]/35 bg-white/80 backdrop-blur-xs flex items-center justify-between gap-4">
              
              {currentStep === 2 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-5 py-2.5 rounded-2xl bg-white hover:bg-gray-100 text-[#1B4332] text-xs font-black uppercase tracking-wider border border-[#B8A790]/50 shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Step 1</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate(eventId ? `/events/${eventId}/team-settings` : '/participant-dashboard')}
                  className="px-5 py-2.5 rounded-2xl bg-white hover:bg-gray-100 text-stone-600 text-xs font-bold border border-[#B8A790]/50 shadow-xs transition-all cursor-pointer"
                >
                  Cancel
                </button>
              )}

              <div className="flex items-center gap-3">
                {currentStep === 1 ? (
                  <div className="flex items-center gap-3">
                    {searchParams.get('mode') === 'edit' && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleCreateTeam()}
                        className="px-5 py-3 rounded-2xl bg-white hover:bg-stone-50 text-[#1B4332] text-xs font-black uppercase tracking-wider border-2 border-[#1B4332] shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{loading ? 'Saving...' : 'Save & Update Team'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!name.trim()) {
                          toast.error('Please enter a team name.');
                          return;
                        }
                        setCurrentStep(2);
                      }}
                      className="px-6 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2"
                    >
                      <span>Proceed to Step 2</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    {searchParams.get('mode') !== 'edit' && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleCreateTeam()}
                        className="px-4 py-3 rounded-2xl bg-white hover:bg-stone-50 text-[#8B5A2B] text-xs font-black uppercase tracking-wider border border-[#D8CFBC] shadow-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        Skip & Create Team Now
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleCreateTeam()}
                      className="px-6 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{loading ? 'Saving...' : searchParams.get('mode') === 'edit' ? 'Save & Update Team' : 'Complete & Launch Team'}</span>
                    </button>
                  </>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>
    </Layout>
  );
};

export default CreateTeamPage;
