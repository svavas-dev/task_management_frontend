// src/components/mentorLayout.tsx
import React, { ReactNode } from 'react';
import MentorSidebar from '@/components/sidebar/mentorSidebar';
import Header from '@/components/Header/index';

interface MentorLayoutProps {
  children: ReactNode;
}

const MentorLayout: React.FC<MentorLayoutProps> = ({ children }) => {
  const sidebarWidth = 80;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F0] to-[#FEF8EB] overflow-x-hidden">
      <div className="flex min-h-screen">
        {/* Mentor Sidebar */}
        <div className="fixed h-screen z-50 w-20">
          <MentorSidebar />
        </div>
        
        {/* Header */}
        <div 
          className="fixed top-0 left-0 right-0 z-40 h-20"
          style={{ marginLeft: sidebarWidth }}
        >
          <Header />
        </div>
        
        {/* Main Content Area */}
        <main 
          className="flex-1 min-h-screen w-full pt-20 z-20"
          style={{ marginLeft: sidebarWidth }}
        >
          <div className="p-4 lg:p-8 max-w-[2000px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default MentorLayout;
