import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Mail, Building, Building2, Award, CheckCircle2, 
  GraduationCap, Star, UserCheck, BookOpen,
  Briefcase
} from 'lucide-react';

interface FacultyProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  faculty: any | null;
  onOnboard: (faculty: any) => void;
}

export const FacultyProfileModal: React.FC<FacultyProfileModalProps> = ({
  isOpen,
  onClose,
  faculty,
  onOnboard
}) => {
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

  const isIndustry = faculty.mentor_type === 'industry' || Boolean(faculty.company_name);

  const specializations: string[] = Array.isArray(faculty.areas_of_expertise)
    ? faculty.areas_of_expertise
    : (Array.isArray(faculty.specializations)
      ? faculty.specializations
      : (Array.isArray(faculty.skills) ? faculty.skills : [
          'Distributed Systems',
          'Cloud Architecture',
          'AI/ML Infrastructure',
          'System Optimization'
        ]));

  const mentorshipAreas: string[] = Array.isArray(faculty.mentorship_areas) ? faculty.mentorship_areas : [];
  const languages: string[] = Array.isArray(faculty.languages) ? faculty.languages : ['English', 'Hindi'];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-md transition-all"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl bg-[#FAF9F6] border border-[#BFB09C] rounded-3xl shadow-2xl overflow-hidden z-10 font-sans max-h-[90vh] overflow-y-auto"
        >
          {/* Header Banner */}
          <div className="h-28 bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#081C15] p-6 flex items-start justify-between relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-[10px] font-black uppercase tracking-wider border border-white/20">
                {isIndustry ? <Briefcase className="w-3.5 h-3.5 text-amber-300" /> : <GraduationCap className="w-3.5 h-3.5 text-emerald-300" />}
                {isIndustry ? "Verified Industry Expert Profile" : "Verified Faculty Advisor Profile"}
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-all cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Profile Details Container */}
          <div className="px-6 pb-6 pt-0 relative space-y-4">
            {/* Avatar & Floating Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-2">
              <div className="flex items-end gap-4">
                <div className="w-22 h-22 rounded-2xl bg-white p-1 shadow-lg border-2 border-[#BFB09C] shrink-0 overflow-hidden">
                  {faculty.profilePhoto ? (
                    <img src={faculty.profilePhoto} alt="Mentor" className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#1B4332] to-[#081C15] text-white flex items-center justify-center font-black text-2xl uppercase shadow-inner">
                      {(faculty.display_name || faculty.name || 'M').charAt(0)}
                    </div>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-black text-[#2D2522]">
                      {faculty.display_name || faculty.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                      {isIndustry ? "Industry Mentor" : "Faculty Mentor"}
                    </span>
                  </div>
                  <p className="text-xs text-[#8B7E74] font-bold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{faculty.email}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOnboard(faculty);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Onboard as Mentor</span>
              </button>
            </div>

            {/* Academic or Corporate Designation Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs">
              <div>
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">Designation</span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1 mt-0.5">
                  <Award className="w-3.5 h-3.5 text-[#1B4332]" />
                  {faculty.designation || faculty.title || (isIndustry ? 'Staff Engineer / Tech Director' : 'Professor & Research Head')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                  {isIndustry ? "Company & Sector" : "Department"}
                </span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1 mt-0.5 truncate">
                  {isIndustry ? <Building2 className="w-3.5 h-3.5 text-[#1B4332]" /> : <Building className="w-3.5 h-3.5 text-[#1B4332]" />}
                  {isIndustry
                    ? `${faculty.company_name || 'Tech Enterprise'} (${faculty.industry_sector || 'Cloud/SaaS'})`
                    : (faculty.department || 'Computer Science & Engineering')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                  {isIndustry ? "Experience & Standing" : "Qualification & Exp"}
                </span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1 mt-0.5">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {faculty.years_of_experience || '12+ Years'} {faculty.highest_qualification ? `• ${faculty.highest_qualification}` : ''}
                </span>
              </div>
            </div>

            {/* Areas of Expertise */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                Areas of Expertise ({specializations.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {specializations.map((spec, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#BFB09C] text-[#1B4332] text-xs font-black shadow-sm"
                  >
                    ✦ {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Mentorship Areas & Languages */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {mentorshipAreas.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8DFD1] space-y-1">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Mentorship Focus Areas
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {mentorshipAreas.map((m, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-900 text-[10px] font-bold">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {languages.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8DFD1] space-y-1">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Languages Spoken
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {languages.map((l, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-stone-100 text-stone-800 text-[10px] font-bold">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Background / Publications / Products */}
            {(faculty.publications || faculty.projects_worked_on || faculty.professional_background || faculty.bio) && (
              <div className="space-y-1.5 p-4 rounded-2xl bg-white border border-[#E8DFD1]">
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                  {isIndustry ? "Professional Track Record & Projects" : "Research Publications & Background"}
                </span>
                <p className="text-xs text-stone-700 leading-relaxed font-medium whitespace-pre-line">
                  {faculty.publications || faculty.projects_worked_on || faculty.professional_background || faculty.bio}
                </p>
              </div>
            )}

            {/* Footer Notice */}
            <div className="pt-2 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-500 font-medium">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-[#1B4332]" />
                Formal mentorship advisory confirmation will be registered upon onboarding.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="font-bold text-[#8B7E74] hover:text-[#2D2522] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

