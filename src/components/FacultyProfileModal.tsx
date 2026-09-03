import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Mail, Building, Building2, Award, CheckCircle2,
  GraduationCap, Star, UserCheck, BookOpen,
  Briefcase, Phone, Globe, ExternalLink, Linkedin,
  FileText, ShieldCheck, Clock, MapPin, Compass,
  Layers, Code2
} from 'lucide-react';
import { StudentProfileService } from '@/services/studentProfile.service';
import { getProfileByUserId } from '@/services/auth.service';

interface FacultyProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  faculty: any | null;
  onOnboard: (faculty: any) => void;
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

export const FacultyProfileModal: React.FC<FacultyProfileModalProps> = ({
  isOpen,
  onClose,
  faculty,
  onOnboard,
  actionButtonLabel = 'Onboard as Mentor'
}) => {
  const [profile, setProfile] = useState<any>(faculty);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'expertise' | 'track_record'>('overview');

  // Synchronize faculty and fetch complete mentor profile
  useEffect(() => {
    if (!faculty) return;
    setProfile(faculty);

    let isMounted = true;
    const fetchFullDetails = async () => {
      const mentorId = faculty.id || faculty.user_id || faculty.iam_user_id;
      const mentorEmail = faculty.email;
      if (!mentorId && !mentorEmail) return;

      setLoading(true);
      try {
        const [eventProf, authProf] = await Promise.all([
          StudentProfileService.getProfileById(mentorId, mentorEmail).catch(() => null),
          (mentorId ? getProfileByUserId(mentorId).catch(() => null) : Promise.resolve(null))
        ]);

        const merged = {
          ...(faculty || {}),
          ...(authProf?.user || authProf?.data || authProf || {}),
          ...(eventProf?.data || eventProf || {})
        };

        if (isMounted && Object.keys(merged).length > 0) {
          setProfile(merged);
        }
      } catch (err) {
        console.warn('Could not load complete mentor profile:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFullDetails();
    return () => {
      isMounted = false;
    };
  }, [faculty]);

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

  if (!isOpen || !faculty) return null;

  const data = profile || faculty;

  const isIndustry = data.mentor_type === 'industry' || Boolean(data.company_name);
  const firstName = data.Firstname || '';
  const lastName = data.lastname || '';
  const computedName = firstName ? `${firstName} ${lastName}`.trim() : '';
  const displayName = data.display_name || data.name || computedName || 'Mentor Profile';
  const initialLetter = displayName.trim().charAt(0).toUpperCase() || 'M';
  const email = data.email || '';
  const phone = data.contact_number || data.phone || '';
  const genderRaw = (data.gender || '').toUpperCase();
  const genderLabel = genderRaw === 'FEMALE' ? 'Female' : genderRaw === 'MALE' ? 'Male' : data.gender || '';

  // Real Academic / Corporate Standing (NO FAKE FALLBACKS)
  const designation = data.designation || data.title || '';
  const department = data.department || data.course || '';
  const institution = data.institution || data.college_institution || data.institute || '';
  const companyName = data.company_name || '';
  const industrySector = data.industry_sector || '';
  const location = data.institution_location || data.company_location || '';
  const qualification = data.highest_qualification || '';
  const experience = data.years_of_experience || '';
  const availability = data.availability_status || '';

  // Real Skills & Specializations
  const specializations = parseArray(data.areas_of_expertise || data.specializations || data.skills);
  const mentorshipAreas = parseArray(data.mentorship_areas);
  const technicalSkills = parseArray(data.technical_skills);
  const languages = parseArray(data.languages);
  const certifications = parseArray(data.certifications);

  // Real Background & Publications
  const bio = data.bio || data.about || data.professional_background || '';
  const projectsWorkedOn = data.projects_worked_on || data.project_experience || '';
  const keyAchievements = data.key_achievements || '';
  const publications = data.publications || '';

  // Real Social & Professional Links
  const linkedin = data.links?.linkedin || data.linkedin_url || data.linkedin_github_url || '';
  const portfolio = data.links?.portfolio || '';
  const resume = data.links?.resume || '';

  const totalSkillCount = specializations.length + mentorshipAreas.length + technicalSkills.length;
  const hasTrackRecord = Boolean(projectsWorkedOn || keyAchievements || publications);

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

        {/* Modal Dialog Window */}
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
                {isIndustry ? <Briefcase className="w-3.5 h-3.5 text-[#1B4332]" /> : <GraduationCap className="w-3.5 h-3.5 text-[#1B4332]" />}
                {isIndustry ? "Verified Industry Expert Profile" : "Verified Faculty Mentor Profile"}
              </span>
              {loading && (
                <span className="text-[10px] text-[#8B7E74] font-medium animate-pulse">
                  Syncing full mentor profile...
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
                      {isIndustry ? 'Industry Mentor' : 'Faculty Mentor'}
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

              {onOnboard && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOnboard(data);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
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
                Overview & Standing
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('expertise')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'expertise'
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'bg-white text-[#5C615E] border border-[#D8CFBC] hover:bg-[#FAF7F2]'
                }`}
              >
                <span>Expertise & Mentorship</span>
                {totalSkillCount > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    activeTab === 'expertise' ? 'bg-white/20 text-white' : 'bg-[#FAF6F0] text-[#1B4332]'
                  }`}>
                    {totalSkillCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('track_record')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'track_record'
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'bg-white text-[#5C615E] border border-[#D8CFBC] hover:bg-[#FAF7F2]'
                }`}
              >
                <span>Track Record & Research</span>
                {hasTrackRecord && (
                  <span className={`w-2 h-2 rounded-full ${activeTab === 'track_record' ? 'bg-emerald-300' : 'bg-emerald-600'}`} />
                )}
              </button>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4">
            {/* ══════════════════════ TAB 1: OVERVIEW & STANDING ══════════════════════ */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* Designation & Institutional Grid */}
                <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-3">
                  <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-[#1B4332]" />
                    <span>Designation & Mentorship Standing</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] space-y-1">
                      <span className="text-[10px] font-black uppercase text-[#8B7E74] block">Designation / Title</span>
                      <span className="font-extrabold text-[#1B4332] flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span className="line-clamp-1">{designation || '-'}</span>
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] space-y-1">
                      <span className="text-[10px] font-black uppercase text-[#8B7E74] block">
                        {isIndustry ? 'Company & Sector' : 'Institution & Department'}
                      </span>
                      <span className="font-extrabold text-[#1B4332] flex items-center gap-1.5">
                        {isIndustry ? <Building2 className="w-3.5 h-3.5 text-[#1B4332] shrink-0" /> : <Building className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />}
                        <span className="line-clamp-1">
                          {isIndustry
                            ? (companyName ? `${companyName} ${industrySector ? `(${industrySector})` : ''}` : '-')
                            : (institution ? `${institution} ${department ? `(${department})` : ''}` : '-')}
                        </span>
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD1] space-y-1">
                      <span className="text-[10px] font-black uppercase text-[#8B7E74] block">Experience & Degree</span>
                      <span className="font-extrabold text-[#1B4332] flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                        <span>{experience ? `${experience} Yrs` : '-'} {qualification ? `• ${qualification}` : ''}</span>
                      </span>
                    </div>
                  </div>

                  {location && (
                    <div className="flex items-center gap-2 text-xs text-[#5C615E] font-medium pt-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                      <span>Location: <strong className="text-[#1B4332]">{location}</strong></span>
                    </div>
                  )}
                </div>

                {/* Professional Background & Bio */}
                {bio && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#1B4332]" />
                      <span>Executive Background & Bio</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {bio}
                    </p>
                  </div>
                )}

                {/* Specializations Quick Preview */}
                {specializations.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-[#1B4332]" />
                        <span>Primary Areas of Expertise ({specializations.length})</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => setActiveTab('expertise')}
                        className="text-[10px] font-bold text-[#1B4332] hover:underline cursor-pointer"
                      >
                        View Full Expertise →
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {specializations.map((spec, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#D8CFBC] text-[#1B4332] text-xs font-bold"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Professional & Social Links */}
                {(linkedin || portfolio || resume) && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-[#1B4332]" />
                      <span>Professional & Research Links</span>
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
                          <span>LinkedIn Profile</span>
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
                          <span>Mentorship / Research Page</span>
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
                          <span>Executive CV</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ══════════════════════ TAB 2: EXPERTISE & MENTORSHIP ══════════════════════ */}
            {activeTab === 'expertise' && (
              <div className="space-y-4">
                {/* Specializations */}
                {specializations.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2.5">
                    <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                      Specialized Technical Areas ({specializations.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {specializations.map((spec, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#D8CFBC] text-[#1B4332] text-xs font-bold"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mentorship Focus Areas */}
                {mentorshipAreas.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2.5">
                    <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                      Mentorship Focus Areas ({mentorshipAreas.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {mentorshipAreas.map((m, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technical Skills & Languages */}
                {(technicalSkills.length > 0 || languages.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {technicalSkills.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Core Technologies</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {technicalSkills.map((t, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {languages.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>Languages Spoken</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {languages.map((l, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E8DFD1] text-[#1B4332] text-xs font-bold">
                              {l}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Certifications & Affiliations */}
                {certifications.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#1B4332]" />
                      <span>Certifications & Affiliations ({certifications.length})</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {certifications.map((c, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {totalSkillCount === 0 && (
                  <div className="p-6 rounded-2xl bg-white border border-[#D8CFBC] text-center text-xs text-stone-400">
                    No technical areas of expertise listed yet.
                  </div>
                )}
              </div>
            )}

            {/* ══════════════════════ TAB 3: TRACK RECORD & RESEARCH ══════════════════════ */}
            {activeTab === 'track_record' && (
              <div className="space-y-4">
                {/* Projects Worked On / Enterprise Architectures */}
                {projectsWorkedOn && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#1B4332]" />
                      <span>Projects & Deployments</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {projectsWorkedOn}
                    </p>
                  </div>
                )}

                {/* Key Achievements & Awards */}
                {keyAchievements && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
                      <span>Key Honors & Recognitions</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {keyAchievements}
                    </p>
                  </div>
                )}

                {/* Publications & Research Papers */}
                {publications && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] shadow-2xs space-y-2">
                    <h4 className="text-[11px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#1B4332]" />
                      <span>Academic Publications & Patents</span>
                    </h4>
                    <p className="text-xs text-[#2D2522] font-medium leading-relaxed whitespace-pre-line">
                      {publications}
                    </p>
                  </div>
                )}

                {!hasTrackRecord && (
                  <div className="p-6 rounded-2xl bg-white border border-[#D8CFBC] text-center text-xs text-stone-400">
                    No publications or project portfolio listed yet.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Notice */}
          <div className="px-6 py-3 border-t border-[#E8DFD1] bg-white flex items-center justify-between text-[11px] text-[#8B7E74] font-medium shrink-0">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
              Formal mentorship confirmation will be dispatched upon onboarding.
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

export default FacultyProfileModal;
