// src/components/sidebar/mentorSidebar.tsx
import React, { useState, useRef, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserCircle,
  Sparkles,
  PieChart,
  Settings,
  LogOut,
  HelpCircle,
  Activity,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { routes } from "@/config/routes";

// Savanna Earthy Palette
const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
  surface: "#FFFFFF",
};

const MenuItem = ({ item, isActive }: { item: any; isActive: boolean }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <NavLink
      to={item.href}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative flex items-center justify-center w-12 h-12 mb-2 rounded-xl transition-all duration-200 group"
      style={{
        backgroundColor: isActive ? 'rgba(44, 24, 16, 0.08)' : "transparent",
      }}
    >
      <item.icon
        className="w-5 h-5 transition-all duration-200"
        style={{ 
          color: isActive ? colors.espresso : colors.weatheredSaddle,
          strokeWidth: isActive ? 2.5 : 2
        }}
      />
      
      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 5 }}
            className="absolute left-16 px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap shadow-xl z-50 uppercase tracking-wider border"
            style={{ 
              backgroundColor: colors.surface, 
              color: colors.espresso,
              borderColor: 'rgba(139, 105, 73, 0.1)'
            }}
          >
            {item.name}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Indicator */}
      {isActive && (
        <motion.div
          layoutId="activeTabIndicator"
          className="absolute left-0 w-1 h-6 rounded-r-full"
          style={{ backgroundColor: colors.desertSaddle }}
        />
      )}
    </NavLink>
  );
};

const MentorSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userButtonRef = useRef<HTMLDivElement>(null);
  const [userDropdownPosition, setUserDropdownPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (showUserMenu && userButtonRef.current) {
      const rect = userButtonRef.current.getBoundingClientRect();
      setUserDropdownPosition({
        top: rect.top - 180, // Adjust based on menu height
        left: rect.right + 12,
      });
    }
  }, [showUserMenu]);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: routes.mentorDashboard },
    { name: "Advisory Tasks", icon: Activity, href: routes.mentorDashboard + "/advisory" }, // New top-level feature
    { name: "Analytics", icon: PieChart, href: routes.mentorDashboard + "/analytics" },
    { name: "Settings", icon: Settings, href: routes.mentorSettings },
  ];

  const userMenuItems = [
    { name: "My Mentor Profile", icon: UserCircle, href: routes.mentorProfile },
    { name: "Advisory Capacity", icon: Settings, href: routes.mentorSettings },
    { name: "Support Hub", icon: HelpCircle, href: "#" },
    { name: "Logout Strategy", icon: LogOut, href: routes.login, isSignOut: true },
  ];

  return (
    <>
      <aside 
        className="h-screen w-20 fixed left-0 top-0 z-50 flex flex-col items-center py-6 border-r"
        style={{ backgroundColor: colors.beige, borderColor: 'rgba(139, 105, 73, 0.1)' }}
      >
        {/* Mentor Logo */}
        <div className="mb-10">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md bg-white border"
               style={{ borderColor: 'rgba(139, 105, 73, 0.1)' }}>
            <Sparkles className="w-5 h-5" style={{ color: colors.desertSaddle }} />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col items-center w-full px-2 overflow-y-auto overflow-x-hidden no-scrollbar">
          {menuItems.map((item) => (
            <MenuItem 
              key={item.name} 
              item={item} 
              isActive={location.pathname === item.href} 
            />
          ))}
        </nav>

        {/* Footer Profile Section */}
        <div className="mt-auto pt-6 border-t w-full flex flex-col items-center" style={{ borderColor: 'rgba(139, 105, 73, 0.05)' }}>
           <div ref={userButtonRef} className="relative mb-4">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-all active:scale-95 group overflow-hidden"
                style={{ backgroundColor: colors.espresso }}
              >
                <div className="text-white text-xs font-bold uppercase tracking-tighter">SC</div>
                {/* Visual indicator for mentor status */}
                <div className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border-2 border-white bg-green-500 shadow-sm" />
              </button>
           </div>
        </div>
      </aside>

      {/* User Dropdown Menu */}
      <AnimatePresence>
        {showUserMenu && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="fixed w-56 rounded-2xl shadow-2xl py-3 z-[100] border"
            style={{ 
              top: userDropdownPosition.top, 
              left: userDropdownPosition.left,
              backgroundColor: colors.surface,
              borderColor: 'rgba(139, 105, 73, 0.1)'
            }}
          >
            <div className="px-4 py-2 border-b mb-2" style={{ borderColor: 'rgba(139, 105, 73, 0.05)' }}>
               <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Mentor Context</p>
               <p className="text-sm font-bold truncate" style={{ color: colors.espresso }}>Dr. Sarah Chen</p>
            </div>
            
            <div className="space-y-1 px-2">
              {userMenuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate(item.href);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:bg-black/5"
                  style={{ color: item.isSignOut ? '#E53E3E' : colors.weatheredSaddle }}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for clicking outside */}
      {showUserMenu && (
        <div 
          className="fixed inset-0 z-40 bg-transparent" 
          onClick={() => setShowUserMenu(false)} 
        />
      )}
    </>
  );
};

export default MentorSidebar;
