// src/pages/FunctionalMentor/Dashboard/OnboardingFlow/ProfileCompletion.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Rocket, 
  ChevronRight
} from 'lucide-react';

interface ProfileCompletionProps {
  colors: any;
  onComplete: (data: any) => void;
}

const ProfileCompletion: React.FC<ProfileCompletionProps> = ({ colors, onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    position: '',
    startupExperience: '',
    yearsInIndustry: '',
    bio: ''
  });

  const handleNext = () => {
    if (step < 2) setStep(step + 1);
    else onComplete(formData);
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
           <h2 className="text-2xl font-bold" style={{ color: colors.espresso }}>Complete Your Profile</h2>
           <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>Step {step} of 2: {step === 1 ? 'Core Professional Identity' : 'Optional Expertise'}</p>
        </div>
        <div className="flex space-x-1">
          {[1, 2].map(i => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= step ? 'w-8' : 'w-2'}`} 
                 style={{ backgroundColor: i <= step ? colors.desertSaddle : `${colors.weatheredSaddle}20` }}></div>
          ))}
        </div>
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-6 bg-white p-8 rounded-2xl shadow-sm border"
        style={{ borderColor: `${colors.weatheredSaddle}15` }}
      >
        {step === 1 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Full Name *</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Dr. Sarah Chen"
                    className="w-full px-4 py-2.5 rounded-xl border focus:outline-none transition-all"
                    style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20`, color: colors.espresso }}
                  />
               </div>
               <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Professional Title *</label>
                  <input 
                    type="text" 
                    value={formData.position}
                    onChange={(e) => setFormData({...formData, position: e.target.value})}
                    placeholder="Chief Architect"
                    className="w-full px-4 py-2.5 rounded-xl border focus:outline-none transition-all"
                    style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20`, color: colors.espresso }}
                  />
               </div>
            </div>

            <div className="space-y-1.5">
               <label className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Current Organization *</label>
               <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                  <input 
                    type="text" 
                    value={formData.organization}
                    onChange={(e) => setFormData({...formData, organization: e.target.value})}
                    placeholder="Tech Corp International"
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl border focus:outline-none"
                    style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20`, color: colors.espresso }}
                  />
               </div>
            </div>

            <div className="space-y-1.5">
               <label className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Years in Industry *</label>
               <select 
                 value={formData.yearsInIndustry}
                 onChange={(e) => setFormData({...formData, yearsInIndustry: e.target.value})}
                 className="w-full px-4 py-2.5 rounded-xl border focus:outline-none appearance-none"
                 style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20`, color: colors.espresso }}
               >
                 <option value="">Select range</option>
                 <option value="5-10">5-10 Years</option>
                 <option value="10-15">10-15 Years</option>
                 <option value="15+">15+ Years</option>
               </select>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
             <div className="p-4 rounded-xl flex items-start space-x-3 mb-2" style={{ backgroundColor: `${colors.desertSaddle}05`, border: `1px solid ${colors.desertSaddle}20` }}>
                <Rocket className="w-5 h-5 mt-0.5" style={{ color: colors.desertSaddle }} />
                <p className="text-xs leading-relaxed" style={{ color: colors.weatheredSaddle }}>
                  <span className="font-bold">Pro Tip:</span> Providing startup experience helps us match you with the most relevant project vacancies.
                </p>
             </div>

             <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Startup Experience (Optional)</label>
                <textarea 
                  value={formData.startupExperience}
                  onChange={(e) => setFormData({...formData, startupExperience: e.target.value})}
                  placeholder="Tell us about the startups you have founded or mentored..."
                  className="w-full px-4 py-3 rounded-xl border focus:outline-none min-h-[100px]"
                  style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20`, color: colors.espresso }}
                />
             </div>

             <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Short Professional Bio (Optional)</label>
                <textarea 
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  placeholder="A brief summary of your expertise..."
                  className="w-full px-4 py-3 rounded-xl border focus:outline-none min-h-[100px]"
                  style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20`, color: colors.espresso }}
                />
             </div>
          </div>
        )}

        <div className="pt-6 flex justify-between items-center">
           <p className="text-[10px] italic max-w-[200px]" style={{ color: colors.weatheredSaddle }}>
             All mandatory fields (*) must be filled to proceed to NIC Tagging.
           </p>
           <button 
             onClick={handleNext}
             disabled={step === 1 && (!formData.name || !formData.organization || !formData.position)}
             className="px-8 py-3 rounded-xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center space-x-2"
             style={{ backgroundColor: colors.espresso, color: colors.cream }}
           >
             <span>{step === 1 ? 'Continue' : 'Complete & Start Tagging'}</span>
             <ChevronRight className="w-4 h-4" />
           </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ProfileCompletion;
