// src/pages/FunctionalMentor/Profile/mentorProfilePage.tsx
import React from 'react';
import { motion } from 'framer-motion';
import ProfileTab from '@/pages/FunctionalMentor/Dashboard/profileTab';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const MentorProfilePage: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="pb-12"
    >
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight lowercase first-letter:uppercase" 
            style={{ color: colors.espresso }}>
          Personal Mentor Profile
        </h1>
        <p className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>
          Manage your industry presence and architectural credentials
        </p>
      </div>

      <ProfileTab colors={colors} />
    </motion.div>
  );
};

export default MentorProfilePage;
