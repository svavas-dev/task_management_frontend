import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Mail, Building, Award, CheckCircle2, 
  Sparkles, Send, GraduationCap, ShieldCheck
} from 'lucide-react';

interface CandidateProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: any | null;
  onInvite: (candidate: any) => void;
}

export const CandidateProfileModal: React.FC<CandidateProfileModalProps> = ({
  isOpen,
  onClose,
  candidate,
  onInvite
}) => {
  if (!isOpen || !candidate) return null;

  const isFemale = (candidate.gender || '').toUpperCase() === 'FEMALE';
  const skills: string[] = Array.isArray(candidate.technical_skills) 
    ? candidate.technical_skills 
    : (Array.isArray(candidate.skills) ? candidate.skills : []);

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
          className="relative w-full max-w-2xl bg-[#FAF9F6] border border-[#BFB09C] rounded-3xl shadow-2xl overflow-hidden z-10 font-sans"
        >
          {/* Header Banner */}
          <div className="h-28 bg-linear-to-r from-[#2D6A4F] via-[#1B4332] to-[#123124] p-6 flex items-start justify-between relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-[10px] font-black uppercase tracking-wider border border-white/20">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                Verified Institutional Candidate Dossier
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
          <div className="px-6 pb-6 pt-0 relative">
            {/* Avatar & Floating Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-5">
              <div className="flex items-end gap-4">
                <div className="w-22 h-22 rounded-2xl bg-white p-1 shadow-lg border-2 border-[#BFB09C] shrink-0">
                  <div className="w-full h-full rounded-xl bg-linear-to-br from-[#8B7E74] to-[#4A3E3D] text-white flex items-center justify-center font-black text-2xl uppercase shadow-inner">
                    {(candidate.display_name || candidate.username || 'U').charAt(0)}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-black text-[#2D2522]">
                      {candidate.display_name || candidate.name || candidate.username}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                      Free Agent
                    </span>
                    {isFemale && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pink-100 text-pink-900 border border-pink-300 text-[10px] font-black uppercase">
                        ♀ Female Diversity Qualified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8B7E74] font-bold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{candidate.email}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInvite(candidate);
                }}
                className="px-5 py-2.5 rounded-xl bg-linear-to-r from-[#2D6A4F] to-[#1B4332] hover:from-[#1B4332] hover:to-[#123124] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Invite to Team</span>
              </button>
            </div>

            {/* Academic & Department Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] mb-5 text-xs">
              <div>
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">Department</span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1 mt-0.5">
                  <Building className="w-3.5 h-3.5 text-[#1B4332]" />
                  {candidate.department || 'Computer Science & Engineering'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">Academic Year</span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1 mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#1B4332]" />
                  {candidate.academic_year || 'Final Year (4th Year)'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">Institution</span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1 mt-0.5 truncate">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                  {candidate.college_institution || 'National Institute of Technology'}
                </span>
              </div>
            </div>

            {/* Technical Skills & Competencies */}
            <div className="space-y-2 mb-4">
              <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                Technical Stack & Competencies ({skills.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {skills.length > 0 ? (
                  skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#BFB09C] text-[#1B4332] text-xs font-black shadow-2xs"
                    >
                      ✦ {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-stone-400 italic">No specific skill tags listed</span>
                )}
              </div>
            </div>

            {/* Specialized Competencies (Languages, Design, Hardware, Interests) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-xs">
              {Array.isArray(candidate.programming_languages) && candidate.programming_languages.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Languages
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {candidate.programming_languages.map((l: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-stone-100 text-[#1B4332] text-[10px] font-bold">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(candidate.design_capabilities) && candidate.design_capabilities.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Design Capabilities
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {candidate.design_capabilities.map((d: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-purple-50 text-purple-900 text-[10px] font-bold">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(candidate.hardware_skills) && candidate.hardware_skills.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Hardware / IoT
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {candidate.hardware_skills.map((h: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 text-[10px] font-bold">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(candidate.innovation_interests) && candidate.innovation_interests.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Innovation Interests
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {candidate.innovation_interests.map((inv: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-900 text-[10px] font-bold">
                        {inv}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bio & Project Statement */}
            <div className="space-y-1.5 p-4 rounded-2xl bg-white border border-[#E8DFD1]">
              <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                Candidate Bio & Hackathon Focus
              </span>
              <p className="text-xs text-stone-700 leading-relaxed font-medium">
                {candidate.bio || candidate.project_experience || 
                  'Passionate engineering student looking to collaborate with high-performance hackathon teams on scalable software architectures, AI systems, and modern user experiences.'}
              </p>
            </div>

            {/* Footer Notice */}
            <div className="mt-4 pt-3 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-500 font-medium">
              <span className="flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#1B4332]" />
                Direct Email & In-App Notification will be dispatched upon invitation.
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
