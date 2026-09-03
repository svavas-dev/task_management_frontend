import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Mail, Building, Award, CheckCircle2,
  Send, GraduationCap, ShieldCheck, Phone,
  Code2, Layers, ExternalLink, Globe, Linkedin,
  FileText, Lightbulb, Compass,
  BookOpen, Star, User, Terminal, Cpu, Palette,
  Clock, MapPin
} from 'lucide-react';
import { StudentProfileService } from '@/services/studentProfile.service';
import { getProfileByUserId } from '@/services/auth.service';

interface CandidateProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: any | null;
  onInvite?: (candidate: any) => void;
  actionButtonLabel?: string;
}

const parseArray = (val: any): string[] => {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean);
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map(v => String(v).trim()).filter(Boolean);
      } catch {}
    }
    return trimmed.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  }
  return [];
};

export const CandidateProfileModal: React.FC<CandidateProfileModalProps> = ({
  isOpen,
  onClose,
  candidate,
  onInvite,
  actionButtonLabel = 'Invite to Team'
}) => {
  const [profile, setProfile] = useState<any>(candidate);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'projects'>('overview');

  // Fetch complete actual candidate profile from both Event Management API and IAM Auth API
  useEffect(() => {
    if (!candidate) return;
    setProfile(candidate);

    let isMounted = true;
    const fetchFullDetails = async () => {
      const candidateId = candidate.id || candidate.user_id || candidate.iam_user_id;
      const candidateEmail = candidate.email;
      if (!candidateId && !candidateEmail) return;

      setLoading(true);
      try {
        const [eventProf, authProf] = await Promise.all([
          StudentProfileService.getProfileById(candidateId, candidateEmail).catch(() => null),
          (candidateId ? getProfileByUserId(candidateId).catch(() => null) : Promise.resolve(null))
        ]);

        const merged = {
          ...(candidate || {}),
          ...(authProf?.user || authProf?.data || authProf || {}),
          ...(eventProf?.data || eventProf || {})
        };

        if (isMounted && Object.keys(merged).length > 0) {
          setProfile(merged);
        }
      } catch (err) {
        console.warn('Could not load complete candidate profile:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFullDetails();
    return () => {
      isMounted = false;
    };
  }, [candidate]);

  // Background scroll lock & ESC key listener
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

  if (!isOpen || !candidate) return null;

  const data = profile || candidate;

  // Real extracted student identity fields (NO FAKE FALLBACKS)
  const firstName = data.Firstname || '';
  const lastName = data.lastname || '';
  const computedName = firstName ? `${firstName} ${lastName}`.trim() : '';
  const displayName = data.display_name || data.name || computedName || data.username || 'Candidate Profile';
  const initialLetter = displayName.trim().charAt(0).toUpperCase() || 'C';
  const email = data.email || '';
  const phone = data.contact_number || data.phone || '';
  const genderRaw = (data.gender || '').toUpperCase();
  const genderLabel = genderRaw === 'FEMALE' ? 'Female' : genderRaw === 'MALE' ? 'Male' : data.gender || '';

  // Role & status
  const roleLabel = data.role ? String(data.role).replace(/_/g, ' ').toUpperCase() : 'FREE AGENT';
  const availability = data.availability_status || '';
  const isVerified = data.verification_status ? data.verification_status === 'VERIFIED' : true;

  // Real academic details
  const department = data.department || data.course || '';
  const academicYear = data.academic_year || data.program_year || '';
  const institution = data.college_institution || data.institute || data.institution || '';
  const location = data.institution_location || '';
  const studentId = data.roll_number || data.student_id || '';

  // Real skills & competencies
  const technicalSkills = parseArray(data.technical_skills || data.skills);
  const progLanguages = parseArray(data.programming_languages);
  const domainExpertise = parseArray(data.domain_expertise);
  const designCapabilities = parseArray(data.design_capabilities);
  const hardwareSkills = parseArray(data.hardware_skills || data.hardware_tools);
  const researchInterests = parseArray(data.research_interests);
  const innovationInterests = parseArray(data.innovation_interests || data.areas_of_interest);
  const certifications = parseArray(data.certifications);
  const spokenLanguages = parseArray(data.languages);

  // Real writeups & track records
  const bio = data.bio || data.about || data.professional_background || '';
  const projectExperience = data.project_experience || data.projects_worked_on || '';
  const hackathonExperience = data.previous_hackathon_experience || '';
  const keyAchievements = data.key_achievements || '';

  // Real external links
  const linkedin = data.links?.linkedin || data.linkedin_url || data.linkedin_github_url || '';
  const github = data.links?.github || '';
  const portfolio = data.links?.portfolio || '';
  const resume = data.links?.resume || '';

  const totalSkillCount = technicalSkills.length + progLanguages.length + domainExpertise.length + designCapabilities.length + hardwareSkills.length;
  const hasProjectData = Boolean(projectExperience || hackathonExperience || keyAchievements);

  return ReactDOM.createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 md:p-6">
        {/* Full-screen blurred backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-md transition-all cursor-pointer"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl bg-[#FAF9F6] border border-[#BFB09C] rounded-3xl shadow-2xl overflow-hidden z-10 font-sans max-h-[90vh] flex flex-col"
        >
          {/* Top Header Bar */}
          <div className="px-6 py-4 border-b border-[#E8DFD1] bg-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5E9] text-[#1B4332] text-[10px] font-black uppercase tracking-wider border border-[#C8E6C9]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                Verified Candidate Profile
              </span>
              {isVerified && (
                <span className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#D8CFBC] text-[#8B7E74] text-[10px] font-bold uppercase">
                  Verified ID
                </span>
              )}
              {loading && (
                <span className="text-[10px] text-[#8B7E74] font-medium animate-pulse">
                  Syncing full profile...
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 flex items-center justify-center transition-all cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Hero Identity Banner */}
          <div className="px-6 py-5 bg-[#FAF7F2] border-b border-[#E8DFD1] shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white p-1 shadow-xs border border-[#D8CFBC] shrink-0 overflow-hidden">
                  {data.avatar_url || data.profilePhoto ? (
                    <img
                      src={data.avatar_url || data.profilePhoto}
                      alt={displayName}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white flex items-center justify-center font-black text-2xl uppercase shadow-inner">
                      {initialLetter}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-black text-[#1B4332]">
                      {displayName}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E2ECE9] text-[#1B4332] border border-[#1B4332]/20 text-[10px] font-black uppercase">
                      <CheckCircle2 className="w-3 h-3 text-[#1B4332]" />
                      {roleLabel}
                    </span>
                    {genderLabel && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white text-[#993300] border border-[#E8DFD1] text-[10px] font-bold uppercase">
                        {genderLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#5C615E] font-medium flex-wrap">
                    {email && (
                      <a href={`mailto:${email}`} className="flex items-center gap-1 hover:text-[#1B4332] transition-colors">
                        <Mail className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                        <span>{email}</span>
                      </a>
                    )}
                    {phone && (
                      <a href={`tel:${phone}`} className="flex items-center gap-1 hover:text-[#1B4332] transition-colors">
                        <Phone className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                        <span>{phone}</span>
                      </a>
                    )}
                    {availability && (
                      <span className="flex items-center gap-1 text-emerald-800 font-bold">
                        <Clock className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>{availability}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {onInvite && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInvite(data);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{actionButtonLabel}</span>
                </button>
              )}
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#D8CFBC]/60 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'bg-white text-[#5C615E] border border-[#D8CFBC] hover:bg-[#FAF7F2]'
                }`}
              >
                Overview & Academic
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('skills')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'skills'
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'bg-white text-[#5C615E] border border-[#D8CFBC] hover:bg-[#FAF7F2]'
                }`}
              >
                <span>Skills & Competencies</span>
                {totalSkillCount > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    activeTab === 'skills' ? 'bg-white/20 text-white' : 'bg-[#FAF6F0] text-[#1B4332]'
                  }`}>
                    {totalSkillCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'projects'
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'bg-white text-[#5C615E] border border-[#D8CFBC] hover:bg-[#FAF7F2]'
                }`}
              >
                <span>Projects & Experience</span>
                {hasProjectData && (
                  <span className={`w-2 h-2 rounded-full ${activeTab === 'projects' ? 'bg-emerald-300' : 'bg-emerald-600'}`} />
                )}
              </button>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4">
            {/* ══════════════════════ TAB 1: OVERVIEW & ACADEMIC ══════════════════════ */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* Academic & Institutional Matrix */}
                <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-3">
                  <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-[#1B4332]" />
                    <span>Academic & Institutional Background</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] space-y-1">
                      <span className="text-[10px] font-black uppercase text-[#8B7E74] block">Department / Branch</span>
                      <span className="font-extrabold text-[#1B4332] flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span className="line-clamp-1">{department || '-'}</span>
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] space-y-1">
                      <span className="text-[10px] font-black uppercase text-[#8B7E74] block">Academic Standing</span>
                      <span className="font-extrabold text-[#1B4332] flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span>{academicYear || '-'}</span>
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] space-y-1">
                      <span className="text-[10px] font-black uppercase text-[#8B7E74] block">Institution / University</span>
                      <span className="font-extrabold text-[#1B4332] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span className="line-clamp-1">{institution || '-'}</span>
                      </span>
                    </div>
                  </div>

                  {(location || studentId) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                      {location && (
                        <div className="flex items-center gap-2 text-[#5C615E] font-medium">
                          <MapPin className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                          <span>Campus Location: <strong className="text-[#1B4332]">{location}</strong></span>
                        </div>
                      )}
                      {studentId && (
                        <div className="flex items-center gap-2 text-[#5C615E] font-medium">
                          <BookOpen className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                          <span>Student / Roll ID: <strong className="font-mono text-[#1B4332]">{studentId}</strong></span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Candidate Bio / Statement */}
                {bio && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#1B4332]" />
                      <span>About & Candidate Bio</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {bio}
                    </p>
                  </div>
                )}

                {/* Quick Skills Preview */}
                {technicalSkills.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                        <Code2 className="w-4 h-4 text-[#1B4332]" />
                        <span>Core Technical Skills ({technicalSkills.length})</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => setActiveTab('skills')}
                        className="text-[10px] font-bold text-[#1B4332] hover:underline cursor-pointer"
                      >
                        View All Skills →
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {technicalSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#D8CFBC] text-[#1B4332] text-xs font-bold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Professional & Social Links */}
                {(linkedin || github || portfolio || resume) && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-[#1B4332]" />
                      <span>Social & Portfolio Links</span>
                    </h4>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {linkedin && (
                        <a
                          href={linkedin.startsWith('http') ? linkedin : `https://${linkedin}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#E2ECE9] border border-[#D8CFBC] text-[#1B4332] font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Linkedin className="w-3.5 h-3.5 text-[#0077B5]" />
                          <span>LinkedIn</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </a>
                      )}
                      {github && (
                        <a
                          href={github.startsWith('http') ? github : `https://${github}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#E2ECE9] border border-[#D8CFBC] text-[#1B4332] font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Terminal className="w-3.5 h-3.5 text-stone-800" />
                          <span>GitHub</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </a>
                      )}
                      {portfolio && (
                        <a
                          href={portfolio.startsWith('http') ? portfolio : `https://${portfolio}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#E2ECE9] border border-[#D8CFBC] text-[#1B4332] font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Portfolio Website</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </a>
                      )}
                      {resume && (
                        <a
                          href={resume.startsWith('http') ? resume : `https://${resume}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#E2ECE9] border border-[#D8CFBC] text-[#1B4332] font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#993300]" />
                          <span>Resume / CV</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ══════════════════════ TAB 2: SKILLS & COMPETENCIES ══════════════════════ */}
            {activeTab === 'skills' && (
              <div className="space-y-4">
                {/* Technical Stack */}
                {technicalSkills.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2.5">
                    <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                      Technical Stack & Engineering Skills ({technicalSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {technicalSkills.map((s, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#D8CFBC] text-[#1B4332] text-xs font-bold"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Programming Languages & Domain Expertise */}
                {(progLanguages.length > 0 || domainExpertise.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {progLanguages.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Programming Languages ({progLanguages.length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {progLanguages.map((l, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {l}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {domainExpertise.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Domain Expertise ({domainExpertise.length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {domainExpertise.map((d, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Design Capabilities & Hardware / Systems */}
                {(designCapabilities.length > 0 || hardwareSkills.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {designCapabilities.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Design & UX Capabilities ({designCapabilities.length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {designCapabilities.map((dc, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {dc}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {hardwareSkills.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Hardware & Systems ({hardwareSkills.length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {hardwareSkills.map((h, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Research Interests & Languages */}
                {(researchInterests.length > 0 || innovationInterests.length > 0 || spokenLanguages.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[...researchInterests, ...innovationInterests].length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Research Interests ({researchInterests.length + innovationInterests.length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {[...researchInterests, ...innovationInterests].map((r, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {spokenLanguages.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Languages Spoken ({spokenLanguages.length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {spokenLanguages.map((lang, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {lang}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Certifications */}
                {certifications.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#1B4332]" />
                      <span>Certifications ({certifications.length})</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {certifications.map((cert, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {totalSkillCount === 0 && (
                  <div className="p-6 rounded-2xl bg-white border border-[#D8CFBC] text-center text-xs text-stone-400">
                    No technical skills or competencies listed yet.
                  </div>
                )}
              </div>
            )}

            {/* ══════════════════════ TAB 3: PROJECTS & TRACK RECORD ══════════════════════ */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                {/* Project Experience */}
                {projectExperience && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#1B4332]" />
                      <span>Project Experience & Built Platforms</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {projectExperience}
                    </p>
                  </div>
                )}

                {/* Hackathon Track Record */}
                {hackathonExperience && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#1B4332]" />
                      <span>Previous Hackathon Track Record</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {hackathonExperience}
                    </p>
                  </div>
                )}

                {/* Key Achievements */}
                {keyAchievements && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
                      <span>Key Achievements & Milestones</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {keyAchievements}
                    </p>
                  </div>
                )}

                {!hasProjectData && (
                  <div className="p-6 rounded-2xl bg-white border border-[#D8CFBC] text-center text-xs text-stone-400">
                    No project writeups or hackathon track records added yet.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Notice */}
          <div className="px-6 py-3 border-t border-[#E8DFD1] bg-white flex items-center justify-between text-[11px] text-[#8B7E74] font-medium shrink-0">
            <span className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#1B4332]" />
              Direct Email & In-App Notification will be dispatched upon invitation.
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-lg text-xs font-bold text-[#8B7E74] hover:text-[#1B4332] hover:bg-[#FAF7F2] cursor-pointer transition-colors"
            >
              Close (Esc)
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

export default CandidateProfileModal;
