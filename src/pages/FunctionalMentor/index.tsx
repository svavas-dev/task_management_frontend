// src/pages/FunctionalMentor/index.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProfileCompletion from './Dashboard/OnboardingFlow/ProfileCompletion';
import NICTagging from './Dashboard/OnboardingFlow/NICTagging';
import MentorDashboardContent from './Dashboard/index';
import { MentorProfile } from '@/pages/FunctionalMentor/types';

const colors = {
  espresso: '#2C1810',
  weatheredSaddle: '#8B5A2B',
  desertSaddle: '#C66B3D',
  cream: '#FDF6E9',
  beige: '#FAF3E5'
};

const FunctionalMentorPage: React.FC = () => {
  // Navigation State: 'onboarding-profile' -> 'onboarding-tagging' -> 'dashboard'
  const [viewState, setViewState] = useState<'profile' | 'tagging' | 'dashboard'>('profile');
  const [profileData, setProfileData] = useState<Partial<MentorProfile>>({});

  useEffect(() => {
    // Check if user has already completed onboarding
    // api to be implemented here
    const checkOnboardingStatus = async () => {
      // Simulation: for existing users (like "Dr. Sarah Chen"), skip onboarding
      if (profileData.name === "Dr. Sarah Chen") {
        setViewState('dashboard');
      }
    };
    checkOnboardingStatus();
  }, [profileData.name]);

  const handleProfileComplete = (data: any) => {
    setProfileData(prev => ({ ...prev, ...data }));
    setViewState('tagging');
    console.log("Profile core details captured:", data);
  };

  const handleTaggingComplete = (tags: string[]) => {
    setProfileData(prev => ({ ...prev, nicTags: tags }));
    setViewState('dashboard');
    console.log("NIC Tagging completed. Finalizing registration...", tags);
    // api to be implemented here
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.beige }}>
      <AnimatePresence mode="wait">
        {viewState === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.5 }}
          >
            <ProfileCompletion colors={colors} onComplete={handleProfileComplete} />
          </motion.div>
        )}

        {viewState === 'tagging' && (
          <motion.div
            key="tagging"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.4 }}
          >
            <NICTagging colors={colors} onComplete={handleTaggingComplete} />
          </motion.div>
        )}

        {viewState === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <MentorDashboardContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistence Note (Dev Only) */}
      <div className="fixed bottom-4 right-4 p-3 rounded-lg text-[10px] bg-white shadow-xl max-w-xs border" style={{ borderColor: `${colors.weatheredSaddle}20`, color: colors.weatheredSaddle }}>
         <p className="font-bold flex items-center mb-1">
           <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: colors.desertSaddle }}></span>
           Magic Link Onboarding Flow
         </p>
         <p>Simulation active. Onboarding state is local-only. Final registration triggers upon NIC tagging completion as per functional specs.</p>
      </div>
    </div>
  );
};

export default FunctionalMentorPage;
