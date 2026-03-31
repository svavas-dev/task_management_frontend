// src/pages/FunctionalMentor/Dashboard/InvitationFlow/VacancyInvitationModal.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  UserPlus, 
  Mail, 
  ChevronRight, 
  Briefcase, 
  ShieldCheck, 
  CheckCircle2
} from 'lucide-react';
import { RoleType } from '@/pages/FunctionalMentor/types';

interface VacancyInvitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  colors: any;
}

const VacancyInvitationModal: React.FC<VacancyInvitationModalProps> = ({ isOpen, onClose, colors }) => {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const roles: { type: RoleType; icon: any; description: string }[] = [
    { 
      type: 'Mentor', 
      icon: UserPlus, 
      description: 'Senior industry expert for continuous technical guidance.' 
    },
    { 
      type: 'Advisor', 
      icon: ShieldCheck, 
      description: 'Strategic consultant for business and market alignment.' 
    },
    { 
      type: 'Freelancer', 
      icon: Briefcase, 
      description: 'External contributor for specific technical deliverables.' 
    }
  ];

  const handleSendInvite = () => {
    setIsSending(true);
    // api to be implemented here
    // Simulation: Magic Link generation and email dispatch
    setTimeout(() => {
      setIsSending(false);
      setIsSuccess(true);
      console.log(`Magic link invite sent to ${email} for role ${selectedRole}`);
    }, 1500);
  };

  const resetAndClose = () => {
    setStep(1);
    setSelectedRole(null);
    setEmail('');
    setIsSuccess(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: colors.beige }}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b" style={{ backgroundColor: colors.espresso, borderColor: `${colors.weatheredSaddle}20` }}>
          <div className="flex items-center space-x-3">
             <div className="p-2 rounded-lg bg-orange-500/10">
                <UserPlus className="w-5 h-5" style={{ color: colors.desertSaddle }} />
             </div>
             <h2 className="text-lg font-bold" style={{ color: colors.cream }}>Invite against Vacancy</h2>
          </div>
          <button onClick={resetAndClose} className="p-1 rounded-full hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" style={{ color: colors.cream }} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            {!isSuccess ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {step === 1 ? (
                  <div className="space-y-4">
                    <p className="text-sm font-medium" style={{ color: colors.espresso }}>Select the external role for this vacancy:</p>
                    <div className="grid grid-cols-1 gap-3">
                      {roles.map((role) => {
                        const Icon = role.icon;
                        const isSelected = selectedRole === role.type;
                        return (
                          <button
                            key={role.type}
                            onClick={() => setSelectedRole(role.type)}
                            className="flex items-center p-4 rounded-xl border-2 transition-all hover:shadow-md"
                            style={{ 
                              backgroundColor: colors.cream, 
                              borderColor: isSelected ? colors.desertSaddle : `${colors.weatheredSaddle}20` 
                            }}
                          >
                            <div className="p-3 rounded-xl mr-4" style={{ backgroundColor: isSelected ? `${colors.desertSaddle}20` : `${colors.weatheredSaddle}10` }}>
                               <Icon className="w-5 h-5" style={{ color: isSelected ? colors.desertSaddle : colors.weatheredSaddle }} />
                            </div>
                            <div className="text-left flex-1">
                              <h4 className="font-bold text-sm" style={{ color: colors.espresso }}>{role.type}</h4>
                              <p className="text-[10px] mt-0.5" style={{ color: colors.weatheredSaddle }}>{role.description}</p>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-orange-500 bg-orange-500' : 'border-gray-300'}`}>
                               {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <button 
                      disabled={!selectedRole}
                      onClick={() => setStep(2)}
                      className="w-full mt-4 py-3 rounded-xl flex items-center justify-center space-x-2 font-bold transition-all disabled:opacity-50"
                      style={{ backgroundColor: colors.espresso, color: colors.cream }}
                    >
                      <span>Continue to Invitation</span>
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.weatheredSaddle }}>Recipient Email</label>
                       <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                          <input 
                            type="email" 
                            placeholder="e.g. expert@industry.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-xl border-2 transition-all focus:outline-none"
                            style={{ 
                              backgroundColor: colors.cream, 
                              borderColor: `${colors.weatheredSaddle}20`,
                              color: colors.espresso
                            }}
                          />
                       </div>
                    </div>

                    <div className="rounded-xl p-4" style={{ backgroundColor: `${colors.desertSaddle}05`, border: `1px dashed ${colors.desertSaddle}30` }}>
                       <p className="text-[11px] leading-relaxed" style={{ color: colors.weatheredSaddle }}>
                         <span className="font-bold">System Note:</span> The recipient will receive a <span className="text-orange-600 font-bold italic">Magic Link</span> for instant authentication. Registration logic will trigger only upon successful acceptance.
                       </p>
                    </div>

                    <div className="flex space-x-3 pt-2">
                       <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl font-bold transition-colors border" style={{ color: colors.espresso, borderColor: colors.weatheredSaddle }}>
                         Back
                       </button>
                       <button 
                         disabled={!email || isSending}
                         onClick={handleSendInvite}
                         className="flex-[2] py-3 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50"
                         style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}
                       >
                         {isSending ? (
                           <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                         ) : (
                           <>
                             <UserPlus className="w-4 h-4" />
                             <span>Send Magic Link Invite</span>
                           </>
                         )}
                       </button>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 space-y-6"
              >
                <div className="inline-flex p-4 rounded-full bg-green-100 shadow-inner">
                   <CheckCircle2 className="w-12 h-12 text-green-600" />
                </div>
                <div>
                   <h3 className="text-xl font-bold" style={{ color: colors.espresso }}>Invitation Dispatched!</h3>
                   <p className="text-sm mt-2" style={{ color: colors.weatheredSaddle }}>
                     Success! A magic link has been sent to <span className="font-bold underline">{email}</span>.
                   </p>
                </div>
                <div className="bg-white/50 p-4 rounded-xl text-[11px] text-left italic border border-green-200" style={{ color: colors.weatheredSaddle }}>
                   "That person is registered as a mentor in the database ONLY & ONLY THEN [when invite is accepted]" 
                   <br/>— System Governance Compliance verified.
                </div>
                <button 
                  onClick={resetAndClose}
                  className="w-full py-3 rounded-xl font-bold transition-all shadow-md"
                  style={{ backgroundColor: colors.espresso, color: colors.cream }}
                >
                  Return to Control Center
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default VacancyInvitationModal;
