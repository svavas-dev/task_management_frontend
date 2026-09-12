// @/components/layout.tsx
import React, { ReactNode, useState } from 'react';
import { NavLink } from 'react-router-dom';
import Sidebar from '@/components/sidebar/sidebar';
import Header from '@/components/Header/index';
import { routes } from '@/config/routes';
import { BarChart3, LayoutGrid, MessageSquare, FileText, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProfileIncompleteBanner } from '@/components/common/ProfileIncompleteBanner';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const sidebarWidth = 80;
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="flex min-h-screen relative overflow-x-hidden">
        {/* Desktop Sidebar */}
        <div 
          className="hidden xl:block fixed h-screen z-30"
          style={{ width: sidebarWidth }}
        >
          <Sidebar variant="desktop" />
        </div>

        {/* Mobile Sidebar sliding drawer container */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div 
              className="xl:hidden fixed inset-0 z-50 flex"
              exit={{ opacity: 0 }}
            >
              {/* Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setIsMobileOpen(false)}
              />
              {/* Drawer Body */}
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween", duration: 0.25 }}
                className="relative flex flex-col w-72 h-full shadow-2xl z-50"
                onClick={(e) => e.stopPropagation()}
              >
                <Sidebar variant="drawer" onCloseDrawer={() => setIsMobileOpen(false)} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Header - Higher z-index than sidebar but lower than dropdowns */}
        <div 
          className="fixed top-0 left-0 right-0 z-40 h-16 ml-0 xl:ml-20"
        >
          <Header onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)} />
        </div>
        
        {/* Main Content - Higher than sidebar but lower than dropdowns */}
        <div 
          className="flex-grow min-w-0 min-h-screen w-full pt-16 pb-16 xl:pb-0 z-20 ml-0 xl:ml-20"
        >
          <ProfileIncompleteBanner />
          <main className="p-1 md:p-2">
            <div className="max-w-[2500px] mx-auto">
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

        {/* Mobile Bottom Navigation Bar */}
        <div 
          className="xl:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#F5F0E9] border-t border-black/15 z-40 flex items-center justify-around px-2 shadow-lg"
        >
          <NavLink
            to={routes.dashboard}
            className={({ isActive }) => 
              `flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
                isActive ? "text-[#993300]" : "text-[rgb(79,60,42)] opacity-70"
              }`
            }
          >
            <BarChart3 className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Dashboard</span>
          </NavLink>

          <NavLink
            to={routes.projects}
            className={({ isActive }) => 
              `flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
                isActive ? "text-[#993300]" : "text-[rgb(79,60,42)] opacity-70"
              }`
            }
          >
            <LayoutGrid className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Projects</span>
          </NavLink>

          <NavLink
            to={routes.messages}
            className={({ isActive }) => 
              `flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
                isActive ? "text-[#993300]" : "text-[rgb(79,60,42)] opacity-70"
              }`
            }
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5 mb-0.5" />
              <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
            </div>
            <span className="text-[10px]">Messages</span>
          </NavLink>

          <NavLink
            to="/forms"
            className={({ isActive }) => 
              `flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
                isActive ? "text-[#993300]" : "text-[rgb(79,60,42)] opacity-70"
              }`
            }
          >
            <div className="relative">
              <FileText className="w-5 h-5 mb-0.5" />
              <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
            </div>
            <span className="text-[10px]">Forms</span>
          </NavLink>

          <NavLink
            to={routes.profile}
            className={({ isActive }) => 
              `flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
                isActive ? "text-[#993300]" : "text-[rgb(79,60,42)] opacity-70"
              }`
            }
          >
            <User className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Profile</span>
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default Layout;