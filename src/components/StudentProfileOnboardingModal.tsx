import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Code2, Award, CheckCircle, ShieldCheck, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { StudentProfileService } from '@/services/studentProfile.service';
import { toast } from 'react-hot-toast';

interface StudentProfileOnboardingModalProps {
  isOpen: boolean;
  initialProfile?: any;
  onComplete: (updatedProfile: any) => void;
  onClose?: () => void;
  isMandatory?: boolean;
}

const SKILL_OPTIONS = {
  technical: ['Full-Stack Web', 'Frontend React', 'Backend Node.js', 'Machine Learning', 'Data Science', 'Mobile App Dev', 'Cloud Infra (AWS/GCP)', 'Cybersecurity', 'DevOps'],
  domain: ['Healthcare & Biotech', 'FinTech & Banking', 'EdTech & Learning', 'Clean Energy & Climate', 'Supply Chain & Logistics', 'Smart Cities & IoT', 'AI & Automation'],
  languages: ['Python', 'TypeScript/JavaScript', 'C++', 'Java', 'Rust', 'Go', 'SQL', 'Dart/Flutter'],
  design: ['UI/UX Design', 'Figma Prototyping', 'User Research', 'Design Systems', '3D Modeling & Blender'],
  hardware: ['IoT Sensors', 'Arduino & ESP32', 'Raspberry Pi', 'Embedded C', 'Robotics & Mechatronics', 'PCB Design']
};

export const StudentProfileOnboardingModal: React.FC<StudentProfileOnboardingModalProps> = ({
  isOpen,
  initialProfile,
  onComplete,
  onClose,
  isMandatory = false
}) => {
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isMandatoryMode = isMandatory || (!initialProfile || !initialProfile.is_profile_complete);

  // Form State
  const [displayName, setDisplayName] = useState(initialProfile?.display_name || '');
  const [department, setDepartment] = useState(initialProfile?.department || 'Computer Science');
  const [programYear, setProgramYear] = useState(initialProfile?.program_year || '3rd Year B.Tech');
  const [collegeInstitution, setCollegeInstitution] = useState(initialProfile?.college_institution || '');
  const [contactNumber, setContactNumber] = useState(initialProfile?.contact_number || '');
  const [linkedinGithubUrl, setLinkedinGithubUrl] = useState(initialProfile?.linkedin_github_url || '');

  // Skills Arrays
  const [technicalSkills, setTechnicalSkills] = useState<string[]>(initialProfile?.technical_skills || []);
  const [domainExpertise, setDomainExpertise] = useState<string[]>(initialProfile?.domain_expertise || []);
  const [programmingLanguages, setProgrammingLanguages] = useState<string[]>(initialProfile?.programming_languages || []);
  const [designCapabilities, setDesignCapabilities] = useState<string[]>(initialProfile?.design_capabilities || []);
  const [hardwareSkills, setHardwareSkills] = useState<string[]>(initialProfile?.hardware_skills || []);

  // Experience & Research
  const [projectExperience, setProjectExperience] = useState(initialProfile?.project_experience || '');
  const [previousHackathonExperience, setPreviousHackathonExperience] = useState(initialProfile?.previous_hackathon_experience || '');
  const [researchInterests, setResearchInterests] = useState(initialProfile?.research_interests?.join(', ') || '');
  const [availabilityStatus, setAvailabilityStatus] = useState(initialProfile?.availability_status || 'Full-time Active');
  const [consentGiven, setConsentGiven] = useState(initialProfile?.consent_given ?? true);

  // Scroll freeze & Escape key listener
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && onClose && !isMandatoryMode) {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = 'unset';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose, isMandatoryMode]);

  if (!isOpen) return null;

  const toggleTag = (list: string[], setList: (val: string[]) => void, tag: string) => {
    if (list.includes(tag)) {
      setList(list.filter(t => t !== tag));
    } else {
      setList([...list, tag]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error("Please enter your display name");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        display_name: displayName,
        department,
        academic_year: programYear,
        program_year: programYear,
        college_institution: collegeInstitution,
        contact_number: contactNumber,
        linkedin_github_url: linkedinGithubUrl,
        skills: [...technicalSkills, ...programmingLanguages],
        technical_skills: technicalSkills,
        domain_expertise: domainExpertise,
        programming_languages: programmingLanguages,
        design_capabilities: designCapabilities,
        hardware_skills: hardwareSkills,
        project_experience: projectExperience,
        previous_hackathon_experience: previousHackathonExperience,
        research_interests: researchInterests.split(',').map((s: string) => s.trim()).filter(Boolean),
        availability_status: availabilityStatus,
        consent_given: consentGiven,
        is_profile_complete: true
      };

      const updated = await StudentProfileService.updateProfile(payload);
      toast.success("Student Profile setup complete!");
      onComplete(updated);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to save profile setup.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose && !isMandatoryMode) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#FDFBF7] rounded-3xl shadow-2xl border border-[#E8DFD1] overflow-hidden flex flex-col my-8 relative"
      >
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-[#2D5A27] via-[#1B4332] to-[#3B2F2F] p-6 text-white relative">
          {onClose && !isMandatoryMode && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-all"
              title="Close (Esc)"
            >
              ✕
            </button>
          )}
          <div className="flex justify-between items-start pr-8">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold backdrop-blur-md border border-white/20">
                <Sparkles className="w-3.5 h-3.5 text-amber-200" /> Participant Setup
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white">Complete Your Student Profile</h2>
              <p className="text-xs text-amber-100/90 max-w-lg">
                This single step powers team matchmaking, grants project visibility to recruiters & convenors, and aligns you with event challenges.
              </p>
            </div>
            <div className="text-right text-xs text-amber-200 font-bold bg-white/10 px-2.5 py-1 rounded-xl border border-white/10">
              Step {step} of 3
            </div>
          </div>

          {/* Step Indicator Bar */}
          <div className="flex items-center gap-2 mt-5">
            <div className={`h-1.5 flex-1 rounded-full transition-all ${step >= 1 ? 'bg-amber-300' : 'bg-white/20'}`} />
            <div className={`h-1.5 flex-1 rounded-full transition-all ${step >= 2 ? 'bg-amber-300' : 'bg-white/20'}`} />
            <div className={`h-1.5 flex-1 rounded-full transition-all ${step >= 3 ? 'bg-amber-300' : 'bg-white/20'}`} />
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1 overflow-y-auto max-h-[70vh]">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" /> Academic & Contact Registration Details
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Hitansh Oswal"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">College / Institution</label>
                  <input
                    type="text"
                    required
                    value={collegeInstitution}
                    onChange={(e) => setCollegeInstitution(e.target.value)}
                    placeholder="D.Y. Patil School of Engineering"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Computer Science / IT"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Programme / Year</label>
                  <input
                    type="text"
                    required
                    value={programYear}
                    onChange={(e) => setProgramYear(e.target.value)}
                    placeholder="B.Tech 3rd Year"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Number</label>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn / GitHub Profile URL</label>
                  <input
                    type="url"
                    value={linkedinGithubUrl}
                    onChange={(e) => setLinkedinGithubUrl(e.target.value)}
                    placeholder="https://github.com/hitanshoswal"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-600" /> Technical Capabilities & Domain Expertise
              </h3>

              {/* Technical Skills */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Technical Stack</label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.technical.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(technicalSkills, setTechnicalSkills, tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        technicalSkills.includes(tag)
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Programming Languages */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Programming Languages</label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.languages.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(programmingLanguages, setProgrammingLanguages, tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        programmingLanguages.includes(tag)
                          ? 'bg-teal-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Domain Expertise */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Domain Expertise</label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.domain.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(domainExpertise, setDomainExpertise, tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        domainExpertise.includes(tag)
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Design Capabilities */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Design & Prototyping Capabilities</label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.design.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(designCapabilities, setDesignCapabilities, tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        designCapabilities.includes(tag)
                          ? 'bg-purple-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hardware & IoT Skills */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Hardware & Embedded Systems</label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.hardware.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(hardwareSkills, setHardwareSkills, tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        hardwareSkills.includes(tag)
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" /> Project Experience & Governance Consent
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Key Project Experience</label>
                <textarea
                  rows={2}
                  value={projectExperience}
                  onChange={(e) => setProjectExperience(e.target.value)}
                  placeholder="Describe recent projects you've built, deployed, or researched..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Previous Hackathon / Event History</label>
                <textarea
                  rows={2}
                  value={previousHackathonExperience}
                  onChange={(e) => setPreviousHackathonExperience(e.target.value)}
                  placeholder="List past hackathons, awards won, or competitive programming ranks..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Research & Innovation Interests</label>
                <input
                  type="text"
                  value={researchInterests}
                  onChange={(e) => setResearchInterests(e.target.value)}
                  placeholder="e.g. Quantum Computing, Autonomous Systems, Blockchain Security (comma separated)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Availability Status</label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Full-time Active">Full-time Active (Dedicated to event)</option>
                  <option value="Available Weekends">Available Weekends & Evenings</option>
                  <option value="Flexible Collaborator">Flexible Collaborator</option>
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="consentCheck"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-1 w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <label htmlFor="consentCheck" className="text-xs text-emerald-900 leading-relaxed cursor-pointer font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 inline mr-1" />
                  <strong>Consent Declaration:</strong> I declare that all submitted academic and skill details are accurate, and I grant consent for my profile to be visible to prospective event teammates, mentors, and organizing convenors.
                </label>
              </div>
            </motion.div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting || !consentGiven}
                className="px-6 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:opacity-90 disabled:opacity-50 shadow-md flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> {isSubmitting ? 'Saving Profile...' : 'Complete Registration Setup'}
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
};
