// @/components/mentorAdvisorLayout.tsx
import React, { ReactNode } from 'react';
import MentorAdvisorSidebar from '@/components/sidebar/mentorAdvisorSidebar';
import MentorAdvisorHeader from '@/components/Header/mentorAdvisorHeader';
import { motion } from 'framer-motion';
import { ProfileIncompleteBanner } from '@/components/common/ProfileIncompleteBanner';

interface MentorAdvisorLayoutProps {
  children: ReactNode;
}

const MentorAdvisorLayout: React.FC<MentorAdvisorLayoutProps> = ({ children }) => {
  const sidebarWidth = 80;

  return (
    <div className="min-h-screen bg-[#F5F0E9] overflow-x-hidden font-sans">
      <div className="flex min-h-screen">
        {/* Mentor Advisor Sidebar */}
        <div className="fixed h-screen z-50 w-20">
          <MentorAdvisorSidebar />
        </div>
        
        {/* Header */}
        <div 
          className="fixed top-0 left-0 right-0 z-40 h-16"
          style={{ marginLeft: sidebarWidth }}
        >
          <MentorAdvisorHeader />
        </div>
        
        {/* Main Content Area */}
        <main 
          className="flex-1 min-h-screen w-full pt-16 z-20"
          style={{ marginLeft: sidebarWidth }}
        >
          <ProfileIncompleteBanner />
          <div className="w-full">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MentorAdvisorLayout;
