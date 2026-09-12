// @/components/MentorAdvisorProfile/mentorAdvisorProfileCompletion.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, 
  Briefcase, 
  ChevronRight,
  ShieldCheck,
  Award
} from "lucide-react";
import { updateMyProfile, updateMyMentorProfile } from "@/services/auth.service";
import { toast } from "react-hot-toast";

// Sthitih Forest Green & Sage Palette
const colors = {
  espresso: "#0F172A",
  weatheredSaddle: "#475569",
  desertSaddle: "#2D6A4F",
  cream: "#FAF9F6",
  beige: "#FFFBEB",
  surface: "#FFFFFF",
  border: "#E2E8F0",
  borderDark: "#CBD5E1",
};

interface MentorAdvisorProfileCompletionProps {
  onComplete: () => void;
  userEmail: string;
}

const MentorAdvisorProfileCompletion: React.FC<MentorAdvisorProfileCompletionProps> = ({ onComplete, userEmail }) => {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    Firstname: "",
    lastname: "",
    username: "",
    gender: "MALE",
    country: "",
    pincode: "",
    organization: "", // Maps to institute
    position: "", // Maps to course
    yearsInIndustry: "", // Maps to yearofpassing
    about: "", // Maps to bio
    skills: "", // Maps to skills
  });

  const handleNext = () => {
    if (step < 2) {
      if (!formData.Firstname || !formData.lastname || !formData.username || !formData.country || !formData.pincode) {
        toast.error("Please fill in all core details.");
        return;
      }
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.organization || !formData.position || !formData.yearsInIndustry) {
      toast.error("Please fill in all professional credentials.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        Firstname: formData.Firstname,
        lastname: formData.lastname,
        username: formData.username,
        country: formData.country,
        pincode: formData.pincode,
        gender: formData.gender,
        institute: formData.organization,
        organization: formData.organization,
        course: formData.position,
        designation: formData.position,
        yearofpassing: Number(formData.yearsInIndustry) || 0,
        years_of_experience: Number(formData.yearsInIndustry) || 0,
        about: formData.about || `Professional in ${formData.position} at ${formData.organization}`,
        skills: formData.skills
          ? formData.skills.split(",").map((s) => s.trim()).filter((s) => s)
          : ["Mentorship"],
        areas_of_expertise: formData.skills
          ? formData.skills.split(",").map((s) => s.trim()).filter((s) => s)
          : ["Mentorship"],
        avatarType: "upload" as const,
      };

      await updateMyProfile(payload);
      await updateMyMentorProfile({
        ...payload,
        mentor_type: "industry",
        role: "industry_expert",
      }).catch((e) => console.warn("Failed to sync mentor table:", e));

      toast.success("Profile initialized successfully!");
      onComplete();
    } catch (err) {
      toast.error("Failed to save professional profile.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border font-sans select-none"
         style={{ borderColor: colors.border }}>
      
      {/* Header section with theme background */}
      <div className="p-6 text-center border-b" style={{ backgroundColor: colors.cream, borderColor: colors.border }}>
        <div className="w-12 h-12 bg-[#2D6A4F] text-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-md">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-lg font-bold" style={{ color: colors.espresso }}>Complete Your Professional Profile</h3>
        <p className="text-xs font-semibold mt-1" style={{ color: colors.weatheredSaddle }}>
          Step {step} of 2: {step === 1 ? "Personal Identity" : "Advisory Credentials"}
        </p>

        {/* Dynamic Progress indicator */}
        <div className="flex space-x-1 mt-4 justify-center">
          {[1, 2].map((i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i <= step ? 'w-10' : 'w-3.5'}`} 
                 style={{ backgroundColor: i <= step ? colors.desertSaddle : "#E2E8F0" }} />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>First Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.Firstname}
                    onChange={(e) => setFormData({ ...formData, Firstname: e.target.value })}
                    placeholder="Jane"
                    className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#2D6A4F]"
                    style={{ borderColor: colors.border }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Last Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastname}
                    onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                    placeholder="Doe"
                    className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#2D6A4F]"
                    style={{ borderColor: colors.border }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Email (Unmodifiable)</label>
                <input
                  type="email"
                  disabled
                  value={userEmail}
                  className="w-full px-3 py-2 text-xs rounded-xl border bg-gray-100 text-gray-500 cursor-not-allowed"
                  style={{ borderColor: colors.border }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Username *</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })}
                  placeholder="janesmith"
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#2D6A4F]"
                  style={{ borderColor: colors.border }}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Gender *</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#2D6A4F]"
                    style={{ borderColor: colors.border }}
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Country *</label>
                  <input
                    type="text"
                    required
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="India"
                    className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#2D6A4F]"
                    style={{ borderColor: colors.border }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Pincode *</label>
                  <input
                    type="text"
                    required
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    placeholder="94016"
                    className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#2D6A4F]"
                    style={{ borderColor: colors.border }}
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Current Organization *</label>
                  <div className="relative">
                    <Building2 className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.weatheredSaddle }} />
                    <input
                      type="text"
                      required
                      value={formData.organization}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                      placeholder="Stellar Technologies"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none"
                      style={{ borderColor: colors.border }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Years of Exp *</label>
                  <input
                    type="number"
                    required
                    value={formData.yearsInIndustry}
                    onChange={(e) => setFormData({ ...formData, yearsInIndustry: e.target.value })}
                    placeholder="12"
                    className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none"
                    style={{ borderColor: colors.border }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Professional Title / Position *</label>
                <div className="relative">
                  <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.weatheredSaddle }} />
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="Principal Cloud Architect"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none"
                    style={{ borderColor: colors.border }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Skills (Comma-separated)</label>
                <div className="relative">
                  <Award className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.weatheredSaddle }} />
                  <input
                    type="text"
                    value={formData.skills}
                    onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                    placeholder="Cloud Security, Kubernetes, Technical Strategy"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none"
                    style={{ borderColor: colors.border }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Statement of Purpose (Optional)</label>
                <textarea
                  value={formData.about}
                  onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                  placeholder="Tell the teams about your background..."
                  rows={3}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none"
                  style={{ borderColor: colors.border }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form controls */}
        <div className="flex justify-between items-center pt-4 border-t" style={{ borderColor: colors.border }}>
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-5 py-2 text-xs font-bold rounded-xl border hover:bg-gray-50 transition-colors"
              style={{ borderColor: colors.borderDark, color: colors.espresso }}
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step === 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={!formData.Firstname || !formData.lastname || !formData.username || !formData.country || !formData.pincode}
              className="px-6 py-2.5 text-xs font-bold text-white rounded-xl shadow-md flex items-center space-x-1 hover:scale-102 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: colors.espresso }}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-xs font-bold text-white rounded-xl shadow-md hover:scale-102 transition-all disabled:opacity-50"
              style={{ backgroundColor: colors.desertSaddle }}
            >
              {saving ? "Completing Profile..." : "Complete & View Project Details"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default MentorAdvisorProfileCompletion;
