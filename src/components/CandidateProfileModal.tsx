import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Mail, Building, Award, CheckCircle2, 
  Send, GraduationCap, ShieldCheck, Phone,
  Code, Layers, ExternalLink, Globe
} from 'lucide-react';
import { StudentProfileService } from '@/services/studentProfile.service';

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
  const [profile, setProfile] = useState<any>(candidate);
  const [loading, setLoading] = useState(false);

  // Synchronize candidate and fetch complete student profile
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
        const fullData = await StudentProfileService.getProfileById(candidateId, candidateEmail);
        if (isMounted && fullData) {
          setProfile((prev: any) => ({ ...prev, ...fullData }));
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

  const activeData = profile || candidate;
  const isFemale = (activeData.gender || '').toUpperCase() === 'FEMALE';
  const skills: string[] = Array.isArray(activeData.technical_skills) 
    ? activeData.technical_skills 
    : (Array.isArray(activeData.skills) ? activeData.skills : []);

  const displayName = activeData.display_name || activeData.name || activeData.username || 'Candidate';
  const initialLetter = displayName.trim().charAt(0).toUpperCase() || 'C';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm transition-all"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-[#FAF9F6] border border-[#BFB09C] rounded-3xl shadow-2xl overflow-hidden z-10 font-sans max-h-[90vh] flex flex-col"
        >
          {/* Header Banner */}
          <div className="h-28 bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#1B4332] px-6 py-5 flex items-start justify-between relative shrink-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-[11px] font-black uppercase tracking-wider border border-white/20">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Verified Candidate Profile
              </span>
              {loading && (
                <span className="text-[10px] text-emerald-200 font-medium animate-pulse">
                  Syncing full profile...
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-all cursor-pointer z-10"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Profile Content */}
          <div className="px-6 pb-6 pt-0 overflow-y-auto flex-1 space-y-4">
            {/* Avatar & Action Row */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 mb-2">
              <div className="flex items-end gap-3.5">
                <div className="w-20 h-20 rounded-2xl bg-white p-1 shadow-lg border-2 border-[#BFB09C] shrink-0 overflow-hidden">
                  {activeData.avatar_url ? (
                    <img
                      src={activeData.avatar_url}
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
                    <h3 className="text-lg font-black text-[#2D2522]">
                      {displayName}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                      Free Agent
                    </span>
                    {isFemale && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-100 text-pink-900 border border-pink-300 text-[10px] font-black uppercase">
                        ♀ Diversity Qualified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#8B7E74] font-medium flex-wrap">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-stone-500" />
                      <span>{activeData.email}</span>
                    </span>
                    {activeData.contact_number && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-stone-500" />
                        <span>{activeData.contact_number}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInvite(activeData);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5 text-emerald-300" />
                <span>Invite to Team</span>
              </button>
            </div>

            {/* Academic & Department Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">Department</span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1.5 mt-0.5">
                  <Building className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                  <span className="truncate">{activeData.department || 'Computer Science & Engineering'}</span>
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">Academic Year</span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1.5 mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                  <span>{activeData.academic_year || activeData.program_year || 'Final Year (4th Year)'}</span>
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">Institution</span>
                <span className="font-extrabold text-[#2D2522] flex items-center gap-1.5 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                  <span className="truncate">{activeData.college_institution || 'National Institute of Technology'}</span>
                </span>
              </div>
            </div>

            {/* Technical Stack & Competencies */}
            <div className="space-y-2 p-3.5 rounded-2xl bg-white border border-[#E8DFD1]">
              <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                Technical Stack & Competencies ({skills.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {skills.length > 0 ? (
                  skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#BFB09C] text-[#1B4332] text-xs font-bold"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {Array.isArray(activeData.programming_languages) && activeData.programming_languages.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1">
                    <Code className="w-3 h-3 text-[#1B4332]" />
                    <span>Programming Languages</span>
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeData.programming_languages.map((l: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-stone-100 text-[#1B4332] text-[10px] font-bold">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(activeData.design_capabilities) && activeData.design_capabilities.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider flex items-center gap-1">
                    <Layers className="w-3 h-3 text-purple-700" />
                    <span>Design Capabilities</span>
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeData.design_capabilities.map((d: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-purple-50 text-purple-900 text-[10px] font-bold">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(activeData.hardware_skills) && activeData.hardware_skills.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Hardware / IoT
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeData.hardware_skills.map((h: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 text-[10px] font-bold">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(activeData.innovation_interests) && activeData.innovation_interests.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8DFD1] space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                    Innovation Interests
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeData.innovation_interests.map((inv: string, i: number) => (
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
                {activeData.bio || activeData.project_experience || 
                  'Passionate engineering student looking to collaborate with high-performance hackathon teams on scalable software architectures, AI systems, and modern user experiences.'}
              </p>
            </div>

            {/* Previous Experience & Social Profiles */}
            {(activeData.previous_hackathon_experience || activeData.linkedin_github_url) && (
              <div className="p-3.5 rounded-2xl bg-white border border-[#E8DFD1] space-y-2 text-xs">
                {activeData.previous_hackathon_experience && (
                  <div>
                    <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                      Prior Hackathon & Project Track Record
                    </span>
                    <p className="text-xs text-stone-700 mt-0.5 font-medium">
                      {activeData.previous_hackathon_experience}
                    </p>
                  </div>
                )}
                {activeData.linkedin_github_url && (
                  <div className="pt-2 border-t border-stone-100 flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-[#1B4332]" />
                    <span className="text-[11px] font-bold text-stone-600">Portfolio / Profile:</span>
                    <a
                      href={activeData.linkedin_github_url.startsWith('http') ? activeData.linkedin_github_url : `https://${activeData.linkedin_github_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#1B4332] font-black hover:underline flex items-center gap-1"
                    >
                      <span>{activeData.linkedin_github_url}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Footer Notice */}
            <div className="pt-3 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-500 font-medium">
              <span className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#1B4332]" />
                Direct Email & In-App Notification will be dispatched upon invitation.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1 rounded-lg text-xs font-bold text-[#8B7E74] hover:text-[#2D2522] hover:bg-stone-100 cursor-pointer transition-colors"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
