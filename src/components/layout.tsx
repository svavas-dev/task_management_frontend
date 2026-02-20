// @/components/layout.tsx
import React, { ReactNode } from 'react';
import Sidebar from '@/components/sidebar/sidebar';
import Header from '@/components/Header/index';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const sidebarWidth = 80;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F0] to-[#FEF8EB]">
      <div className="flex min-h-screen">
        {/* Sidebar - Lower z-index */}
        <div 
          className="fixed h-screen z-30"
          style={{ width: sidebarWidth }}
        >
          <Sidebar />
        </div>
        
        {/* Header - Higher z-index than sidebar but lower than dropdowns */}
        <div 
          className="fixed top-0 left-0 right-0 z-40 h-16"
          style={{
            marginLeft: sidebarWidth,
          }}
        >
          <Header />
        </div>
        
        {/* Main Content - Higher than sidebar but lower than dropdowns */}
        <div 
          className="flex-1 min-h-screen w-full pt-16 z-20"
          style={{
            marginLeft: sidebarWidth,
          }}
        >
          <main className="p-4 lg:p-6">
            <div className="max-w-[2000px] mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;