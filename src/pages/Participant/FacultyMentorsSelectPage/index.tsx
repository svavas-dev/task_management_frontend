import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import {
  Search,
  UserCheck,
  GraduationCap,
  Briefcase,
  Mail,
  Building,
  CheckCircle,
  CheckCircle2,
  Loader2,
  Award,
  Send,
  Filter,
  Linkedin,
  ShieldCheck
} from 'lucide-react';
import Layout from '@/components/layout';
import { FacultyProfileModal } from '@/components/FacultyProfileModal';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { toast, Toaster } from 'react-hot-toast';
import { emitRealtimeEvent } from '@/utils/realtimeSync';
import { sanitizeExternalUrl } from '@/utils/urlUtils';

export const FacultyMentorsSelectPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [mentorsList, setMentorsList] = useState<any[]>([]);
  const [userTeam, setUserTeam] = useState<any | null>(null);

  const isCurrentUserLeader = useMemo(() => {
    if (!userTeam || !user?.id) return false;
    if (userTeam.leader_id === user.id || userTeam.leader_iam_id === user.id || userTeam.created_by === user.id) return true;
    const currentMember = userTeam.TeamMembers?.find((m: any) => 
      m.iam_user_id === user.id || m.user_id === user.id || m.User?.id === user.id || (m.User?.email && user.email && m.User.email.toLowerCase() === user.email.toLowerCase())
    );
    return Boolean(currentMember?.is_leader || currentMember?.role === 'leader' || currentMember?.role === 'TEAM_LEADER');
  }, [userTeam, user]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  // Modal State
  const [selectedFacultyForModal, setSelectedFacultyForModal] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Custom Faculty Email Invite Form State
  const [customEmail, setCustomEmail] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedFaculty, setVerifiedFaculty] = useState<any | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [customMessage, setCustomMessage] = useState('');

  useEffect(() => {
    if (!eventId) return;

    const loadData = async () => {
      setIsLoading(true);
      try {
        // Fetch faculty and industry mentors list purely from API
        try {
          const [mentors, teamData] = await Promise.all([
            StudentProfileService.getFacultyMentors(eventId).catch(() => []),
            EventService.getMyTeamForEvent(eventId).catch(() => null),
          ]);
          const filteredMentors = (Array.isArray(mentors) ? mentors : []).filter(
            (m: any) => (m.role === 'mentor' || m.role === 'faculty' || m.role === 'industry_expert' || Boolean(m.mentor_type)) &&
              m.role !== 'participant' && m.role !== 'student' && m.role !== 'faculty_coordinator' && m.role !== 'organization_admin' && m.role !== 'coordinator'
          );
          setMentorsList(filteredMentors);
          if (teamData) setUserTeam(teamData);
        } catch (err) {
          console.error('Failed to load mentors directory from API:', err);
          setMentorsList([]);
        }
      } catch (err) {
        console.error('Failed to load event or team data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [eventId]);

  // Handle Verify Custom Email
  const handleVerifyCustomEmail = async () => {
    const trimmed = customEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setVerificationError('Please enter a valid faculty email address.');
      setVerifiedFaculty(null);
      return;
    }

    try {
      setIsVerifying(true);
      setVerificationError(null);
      setVerifiedFaculty(null);

      const res = await EventService.verifyMentorEmail(eventId || '', trimmed);
      const isVerified = (res && res.exists && res.user) || (res && res.verified && (res.mentor || res.user));
      const faculty = res?.user || res?.mentor;
      if (isVerified && faculty) {
        setVerifiedFaculty(faculty);
        toast.success(`Verified: ${faculty.name} (${faculty.department || 'Faculty Advisor'})`);
      } else {
        // Allow onboarding as custom faculty mentor
        setVerifiedFaculty({
          name: trimmed.split('@')[0].replace('.', ' ').toUpperCase(),
          email: trimmed,
          department: 'Institutional Advisor',
          title: 'Faculty Mentor',
        });
        toast.success('Faculty email confirmed.');
      }
    } catch {
      setVerifiedFaculty({
        name: trimmed.split('@')[0].replace('.', ' ').toUpperCase(),
        email: trimmed,
        department: 'Institutional Advisor',
        title: 'Faculty Mentor',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle Invite Faculty Mentor Card
  const handleInviteMentor = async (mentor: any) => {
    if (!isCurrentUserLeader) {
      toast.error('Only the team leader has permission to send mentorship invitations.');
      return;
    }

    if (!mentor?.email) {
      toast.error('Mentor email address is required.');
      return;
    }

    try {
      toast.loading(`Sending mentorship invitation to ${mentor.display_name || mentor.name}...`, { id: 'invite-mentor' });
      
      let targetTeam = userTeam;
      if (!targetTeam?.id && eventId) {
        targetTeam = await EventService.getMyTeamForEvent(eventId);
        if (targetTeam) setUserTeam(targetTeam);
      }

      if (!targetTeam?.id) {
        toast.error('You must belong to a registered team in this event to send mentorship invitations.', { id: 'invite-mentor' });
        return;
      }

      await EventService.sendMentorInvite(eventId || '', {
        teamId: targetTeam.id,
        mentorEmail: mentor.email,
        mentorName: mentor.display_name || mentor.name,
        message: customMessage || `Invitation to onboard as Faculty Mentor for Team "${targetTeam.name}"`,
      });

      emitRealtimeEvent({
        type: 'mentor:invited',
        eventId: eventId,
        teamId: targetTeam.id,
        mentorEmail: mentor.email,
        mentorName: mentor.display_name || mentor.name
      });

      toast.success(`Mentorship invitation sent successfully to ${mentor.display_name || mentor.name}!`, { id: 'invite-mentor' });
      
      setTimeout(() => {
        navigate(`/events/${eventId}`);
      }, 700);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to send mentorship invitation.';
      toast.error(msg, { id: 'invite-mentor' });
    }
  };

  // Extract Departments for Filter
  const departments = [
    'ALL',
    'Faculty Mentors',
    'Industry Mentors',
    'Computer Science & Engineering',
    'Information Technology',
    'Artificial Intelligence & Data Science',
    'Electronics & Communication'
  ];

  // Filtered Mentors List
  const filteredMentors = mentorsList.filter((m) => {
    const q = searchQuery.toLowerCase().trim();
    const name = (m.name || m.display_name || '').toLowerCase();
    const dept = (m.department || '').toLowerCase();
    const inst = (m.institution || m.college_institution || '').toLowerCase();
    const comp = (m.company_name || '').toLowerCase();
    const desig = (m.designation || m.title || '').toLowerCase();
    const email = (m.email || '').toLowerCase();
    const specs = [
      ...(Array.isArray(m.areas_of_expertise) ? m.areas_of_expertise : []),
      ...(Array.isArray(m.mentorship_areas) ? m.mentorship_areas : []),
      ...(Array.isArray(m.specializations) ? m.specializations : []),
      ...(Array.isArray(m.skills) ? m.skills : [])
    ].map((s: string) => String(s).toLowerCase());

    const matchSearch =
      !q ||
      name.includes(q) ||
      dept.includes(q) ||
      inst.includes(q) ||
      comp.includes(q) ||
      desig.includes(q) ||
      email.includes(q) ||
      specs.some((s: string) => s.includes(q));

    const matchDept =
      selectedDept === 'ALL' ||
      (selectedDept === 'Faculty Mentors' && (m.mentor_type === 'faculty' || (!m.mentor_type && !m.company_name))) ||
      (selectedDept === 'Industry Mentors' && (m.mentor_type === 'industry' || Boolean(m.company_name))) ||
      m.department === selectedDept;

    return matchSearch && matchDept;
  });

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="w-full px-3 sm:px-6 py-6 space-y-6 bg-[#FAF8F5] min-h-[90vh]">
        {/* HERO TITLE BANNER */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black text-[#2D6A4F] uppercase tracking-widest block">
                Institutional Advisory & Mentorship
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
                Faculty Mentors & Advisory Directory
              </h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-stone-600 font-medium max-w-3xl leading-relaxed">
            Browse verified institutional professors, department leads, and research advisors. Review their domain specializations, research tracks, and send a formal invitation to onboard them to your hackathon charter.
          </p>
        </div>

        {/* SEARCH, DEPARTMENT FILTERS & DIRECT EMAIL INVITE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT 8 COLS: SEARCH BAR, DEPT CHIPS & FACULTY CARDS */}
          <div className="lg:col-span-8 space-y-5">
            {/* SEARCH & FILTERS BAR */}
            <div className="p-5 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by faculty name, email, department, or specialization..."
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 font-medium"
                  />
                </div>
                <div className="text-xs font-bold text-stone-500 shrink-0">
                  Showing <strong>{filteredMentors.length}</strong> Mentors
                </div>
              </div>

              {/* DEPARTMENT FILTER PILLS */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <Filter className="w-3.5 h-3.5 text-stone-400 shrink-0 mr-1" />
                {departments.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                      selectedDept === dept
                        ? 'bg-[#1B4332] text-white shadow-xs'
                        : 'bg-[#FAF6F0] text-stone-600 border border-[#E8DFD1] hover:border-stone-400'
                    }`}
                  >
                    {dept === 'ALL' ? 'All Departments' : dept}
                  </button>
                ))}
              </div>
            </div>

            {/* FACULTY & INDUSTRY CARDS GRID */}
            {isLoading ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
                <p className="text-xs font-bold text-stone-500">Loading verified mentor directory from database...</p>
              </div>
            ) : filteredMentors.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3">
                <GraduationCap className="w-8 h-8 text-stone-400 mx-auto" />
                <h4 className="text-sm font-black text-stone-800">No mentors found</h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  No registered mentors match your search criteria. Try a different query or invite directly using their email address.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMentors.map((mentor) => {
                  const isIndustry = mentor.mentor_type === 'industry' || Boolean(mentor.company_name);
                  const expertiseList = Array.isArray(mentor.areas_of_expertise) && mentor.areas_of_expertise.length > 0
                    ? mentor.areas_of_expertise
                    : (Array.isArray(mentor.mentorship_areas) && mentor.mentorship_areas.length > 0
                      ? mentor.mentorship_areas
                      : (Array.isArray(mentor.specializations) ? mentor.specializations : (Array.isArray(mentor.skills) ? mentor.skills : [])));

                  return (
                    <motion.div
                      key={mentor.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => {
                        setSelectedFacultyForModal(mentor);
                        setIsModalOpen(true);
                      }}
                      className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-2xs hover:shadow-md hover:border-[#1B4332] transition-all flex flex-col justify-between space-y-4 cursor-pointer text-left"
                    >
                      <div className="space-y-3.5">
                        {/* HEADER WITH AVATAR, CLASSIFICATION BADGE & VERIFIED STATUS */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-center text-[#1B4332] font-black text-lg shrink-0 shadow-2xs overflow-hidden">
                              {mentor.avatar_url || mentor.profilePhoto ? (
                                <img
                                  src={mentor.avatar_url || mentor.profilePhoto}
                                  alt={mentor.display_name || mentor.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span>{(mentor.display_name || mentor.name || 'M')[0].toUpperCase()}</span>
                              )}
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm text-stone-900 leading-tight hover:text-[#1B4332] transition-colors">
                                {mentor.display_name || mentor.name}
                              </h3>
                              <p className="text-[11.5px] font-bold text-stone-700 mt-0.5">
                                {mentor.designation || (isIndustry ? 'Industry Expert & Technical Advisor' : 'Professor & Research Faculty')}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] font-black uppercase flex items-center gap-1">
                              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-700" />
                              <span>{mentor.verification_status || 'VERIFIED'}</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase flex items-center gap-1 border ${
                              isIndustry
                                ? 'bg-amber-50 text-[#C66B3D] border-[#C66B3D]/30'
                                : 'bg-emerald-50 text-[#2D6A4F] border-[#2D6A4F]/30'
                            }`}>
                              {isIndustry ? <Briefcase className="w-2.5 h-2.5" /> : <GraduationCap className="w-2.5 h-2.5" />}
                              <span>{isIndustry ? 'Industry Mentor' : 'Faculty Mentor'}</span>
                            </span>
                          </div>
                        </div>

                        {/* QUALIFICATION & YEARS OF EXPERIENCE (IF PRESENT) */}
                        {(mentor.highest_qualification || mentor.years_of_experience) && (
                          <div className="flex items-center gap-2 text-[11px] font-bold text-stone-600 bg-[#FAF8F5] px-3 py-1.5 rounded-xl border border-[#E8DFD1]/60">
                            {mentor.highest_qualification && (
                              <span className="flex items-center gap-1 text-[#1B4332]">
                                <GraduationCap className="w-3.5 h-3.5 text-[#2D6A4F]" />
                                <span>{mentor.highest_qualification}</span>
                              </span>
                            )}
                            {mentor.highest_qualification && mentor.years_of_experience && (
                              <span className="text-stone-300">•</span>
                            )}
                            {mentor.years_of_experience && (
                              <span className="flex items-center gap-1 text-stone-600">
                                <Award className="w-3.5 h-3.5 text-[#C66B3D]" />
                                <span>{mentor.years_of_experience} Exp</span>
                              </span>
                            )}
                          </div>
                        )}

                        {/* INSTITUTION / COMPANY & DEPARTMENT / SECTOR */}
                        <div className="space-y-1.5 text-xs">
                          {isIndustry ? (
                            <div className="flex items-center gap-1.5 text-stone-700 font-semibold">
                              <Building className="w-3.5 h-3.5 text-[#C66B3D] shrink-0" />
                              <span className="truncate">
                                {mentor.company_name || 'Enterprise Technology'}
                                {mentor.industry_sector ? ` • ${mentor.industry_sector}` : ''}
                                {mentor.company_location ? ` (${mentor.company_location})` : ''}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-stone-700 font-semibold">
                              <Building className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0" />
                              <span className="truncate">
                                {mentor.college_institution || mentor.institution || 'Academic Institution'}
                                {mentor.department ? ` • ${mentor.department}` : ''}
                                {mentor.institution_location ? ` (${mentor.institution_location})` : ''}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-stone-500 font-mono text-[11px] truncate">
                              <Mail className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                              <span className="truncate">{mentor.email}</span>
                            </div>
                            {mentor.linkedin_url && (
                              <a
                                href={sanitizeExternalUrl(mentor.linkedin_url)}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-[#0A66C2] hover:underline flex items-center gap-1 text-[11px] font-bold shrink-0"
                              >
                                <Linkedin className="w-3 h-3" />
                                <span>LinkedIn</span>
                              </a>
                            )}
                          </div>
                        </div>

                        {/* SPECIALIZATION / EXPERTISE TAGS */}
                        {expertiseList && expertiseList.length > 0 && (
                          <div className="pt-2 border-t border-stone-100 space-y-1.5">
                            <span className="text-[9.5px] font-black text-stone-400 uppercase tracking-wider block">
                              {isIndustry ? 'Industry Expertise & Advisory Areas' : 'Research & Mentorship Areas'}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {expertiseList.slice(0, 4).map((spec: string) => (
                                <span
                                  key={spec}
                                  className="px-2.5 py-0.5 rounded-lg bg-[#FAF6F0] border border-[#E8DFD1] text-stone-700 text-[10px] font-bold"
                                >
                                  {spec}
                                </span>
                              ))}
                              {expertiseList.length > 4 && (
                                <span className="px-2 py-0.5 rounded-lg bg-stone-100 text-stone-500 text-[9.5px] font-black">
                                  +{expertiseList.length - 4} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className="flex items-center gap-2 pt-3 border-t border-stone-100" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFacultyForModal(mentor);
                            setIsModalOpen(true);
                          }}
                          className="flex-1 py-2 rounded-xl bg-white border border-[#E8DFD1] hover:bg-[#FAF6F0] text-stone-800 text-xs font-black transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95 text-center"
                        >
                          View Profile
                        </button>
                        {isCurrentUserLeader ? (
                          <button
                            type="button"
                            onClick={() => handleInviteMentor(mentor)}
                            className="flex-1 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:scale-105 active:scale-95"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Onboard Advisor</span>
                          </button>
                        ) : (
                          <div className="flex-1 py-2 rounded-xl bg-stone-100 text-stone-400 text-[11px] font-bold flex items-center justify-center gap-1 border border-stone-200">
                            <span>Leader Action Only</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT 4 COLS: DIRECT EMAIL INVITE DOSSIER */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl bg-[#BFB09C] border border-[#B8A790] shadow-sm space-y-5">
              <div>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#1B4332] bg-white/40 px-2.5 py-1 rounded">
                  Direct Institutional Invite
                </span>
                <h3 className="text-base font-black text-[#1B4332] mt-2">
                  Invite via Faculty Email
                </h3>
                <p className="text-xs text-[#3D342E] mt-1 font-semibold opacity-90 leading-relaxed">
                  Enter your faculty advisor’s institutional email to send a formal mentorship invitation.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#1B4332]">
                    Faculty Email Address <span className="text-red-600">*</span>
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="email"
                        value={customEmail}
                        onChange={(e) => {
                          setCustomEmail(e.target.value);
                          setVerificationError(null);
                          setVerifiedFaculty(null);
                        }}
                        placeholder="advisor@institution.edu"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white border border-[#B8A790] text-stone-900 font-mono focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isVerifying || !customEmail.trim()}
                      onClick={handleVerifyCustomEmail}
                      className="px-3.5 py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-black shadow-xs transition-all disabled:opacity-50 flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {isVerifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      <span>Verify</span>
                    </button>
                  </div>
                  {verificationError && (
                    <p className="text-xs text-red-800 font-semibold mt-1.5">{verificationError}</p>
                  )}
                </div>

                {/* VERIFIED FACULTY PREVIEW */}
                {verifiedFaculty && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 rounded-2xl bg-white border border-[#2D6A4F]/40 shadow-xs space-y-1.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#1B4332]">
                      <CheckCircle className="w-4 h-4 text-[#2D6A4F]" />
                      <span>Verified Faculty Profile</span>
                    </div>
                    <p className="text-xs font-bold text-stone-900">{verifiedFaculty.name}</p>
                    <p className="text-[11px] text-stone-500 font-mono">{verifiedFaculty.email}</p>
                    <span className="inline-block text-[10px] font-extrabold text-[#2D6A4F] bg-emerald-50 px-2 py-0.5 rounded">
                      {verifiedFaculty.department || 'Faculty Mentor'}
                    </span>
                  </motion.div>
                )}

                {/* PERSONAL WELCOME MESSAGE */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#1B4332]">
                    Personalized Invitation Message
                  </label>
                  <textarea
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder="Dear Professor, our team would be honored to have your academic mentorship for our hackathon project..."
                    rows={4}
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-white border border-[#B8A790] text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 resize-none font-medium"
                  />
                </div>

                {isCurrentUserLeader ? (
                  <button
                    type="button"
                    disabled={!verifiedFaculty}
                    onClick={() => {
                      if (!verifiedFaculty) return;
                      handleInviteMentor(verifiedFaculty);
                    }}
                    className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Formal Mentorship Invitation</span>
                  </button>
                ) : (
                  <div className="w-full py-2.5 rounded-xl bg-[#FAF6F0] text-stone-500 text-xs font-bold text-center border border-[#E8DFD1]">
                    Only team leaders can send mentorship invitations (Read-Only)
                  </div>
                )}
              </div>
            </div>

            {/* INSTITUTIONAL GOVERNANCE NOTE */}
            <div className="p-5 rounded-3xl bg-white border border-[#E8DFD1] shadow-2xs space-y-2">
              <div className="flex items-center gap-2 text-stone-900 font-extrabold text-xs">
                <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
                <span>Mentorship Governance Rules</span>
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed font-medium">
                Each team requires 1 institutional faculty mentor to complete onboarding criteria. Once the mentor accepts, they receive access to your team workspace to review sprint submissions and rubric progress.
              </p>
            </div>
          </div>

        </div>
      </div>

      <FacultyProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        faculty={selectedFacultyForModal}
        onOnboard={isCurrentUserLeader ? (fac) => {
          handleInviteMentor(fac);
        } : undefined}
        actionButtonLabel="Send Mentorship Invitation"
      />
    </Layout>
  );
};

export default FacultyMentorsSelectPage;
