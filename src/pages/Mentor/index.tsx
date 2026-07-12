// @/pages/FunctionalMentor/index.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProfileCompletion from './Dashboard/OnboardingFlow/ProfileCompletion';
import NICTagging from './Dashboard/OnboardingFlow/NICTagging';
import MentorDashboardContent from './Dashboard/index';
import { MentorProfile } from '@/pages/Mentor/types';

const colors = {
  espresso: '#2C1810',
  weatheredSaddle: '#8B5A2B',
  desertSaddle: '#C66B3D',
  cream: '#FDF6E9',
  beige: '#FAF3E5'
};

interface FunctionalMentorPageProps {
  projectId?: string;
}

const FunctionalMentorPage: React.FC<FunctionalMentorPageProps> = ({ projectId }) => {
  // Navigation State: 'onboarding-profile' -> 'onboarding-tagging' -> 'dashboard'
  const [viewState, setViewState] = useState<'profile' | 'tagging' | 'dashboard'>('dashboard');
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
    setProfileData((prev: any) => ({ ...prev, ...data }));
    setViewState('tagging');
    console.log("Profile core details captured:", data);
  };

  const handleTaggingComplete = (tags: string[]) => {
    setProfileData((prev: any) => ({ ...prev, nicTags: tags }));
    setViewState('dashboard');
    console.log("NIC Tagging completed. Finalizing registration...", tags);
    // api to be implemented here
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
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
            <MentorDashboardContent projectId={projectId} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FunctionalMentorPage;
