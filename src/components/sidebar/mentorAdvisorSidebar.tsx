// @/components/sidebar/mentorAdvisorSidebar.tsx
import React, { useState, useRef, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  LayoutGrid,
  MessageSquare,
  FileText,
  UserPlus,
  FolderPlus,
  UserCircle,
  LogOut,
  HelpCircle,
  Settings,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { routes } from "@/config/routes";
import CreateProjectModal from "@/pages/User/Dashboard/CreateProjectModal/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/joinProjectModal";
import { PaidFeatureModal, PaidFeatureType } from "@/components/PaidFeatureLockOverlay";
import { registerProject } from "@/services/pis.service";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";

// Unified Brand Theme (matching user sidebar)
const colors = {
  espresso: "rgb(79, 60, 42)", // Deep brown for primary text
  weatheredSaddle: "rgb(124, 94, 66)", // Medium brown
  desertSaddle: "rgb(139, 105, 73)", // Primary cocoa
  cream: "rgb(255, 253, 250)", // Almost white surface
  beige: "rgb(245, 240, 233)", // Warm cream background
  background: "rgb(245, 240, 233)",
  border: "rgba(139, 105, 73, 0.15)", // Subtle cocoa borders
  divider: "rgba(139, 105, 73, 0.08)",
  surface: "rgb(255, 253, 250)",
  success: "rgb(135, 157, 115)",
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
        backgroundColor: isActive ? "rgba(153, 51, 0, 0.16)" : "transparent",
      }}
    >
      <item.icon
        className="w-5 h-5 transition-all duration-200"
        style={{ 
          color: isActive ? "rgb(153, 51, 0)" : colors.espresso,
          strokeWidth: isActive ? 3 : 2.4
        }}
      />
      
      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 5 }}
            className="absolute left-16 px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap shadow-xl z-50 uppercase tracking-wider border pointer-events-none"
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
    </NavLink>
  );
};

const MentorAdvisorSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userButtonRef = useRef<HTMLDivElement>(null);
  const [userDropdownPosition, setUserDropdownPosition] = useState({ top: 0, left: 0 });

  // Modal states
  const [paidFeatureModal, setPaidFeatureModal] = useState<PaidFeatureType | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    if (showUserMenu && userButtonRef.current) {
      const rect = userButtonRef.current.getBoundingClientRect();
      setUserDropdownPosition({
        top: Math.max(10, rect.top - 180), // Adjust based on menu height
        left: rect.right + 12,
      });
    }
  }, [showUserMenu]);

  // Dynamic Base Dashboard Resolution
  const userRole = user?.role?.toLowerCase().trim() || "";
  const baseDashboard = "/mentor-dashboard";
  let displayRoleLabel = "Functional Mentor";

  if (userRole === "industry mentor") {
    displayRoleLabel = "Industry Mentor";
  } else if (userRole === "technical mentor") {
    displayRoleLabel = "Technical Mentor";
  } else if (userRole === "advisor") {
    displayRoleLabel = "Project Advisor";
  }

  const menuItems = [
    { name: "Dashboard", icon: BarChart3, href: baseDashboard },
    { name: "Projects", icon: LayoutGrid, href: "/my-projects" },
    { name: "Messages", icon: MessageSquare, href: "/messages" },
    { name: "Form Builder", icon: FileText, href: "/forms" },
  ];

  const userMenuItems = [
    { name: "My Profile", icon: UserCircle, href: `${baseDashboard}/profile` },
    { name: "Settings", icon: Settings, href: "/mentor-dashboard/settings" },
    { name: "Support Hub", icon: HelpCircle, href: "#" },
    { name: "Logout", icon: LogOut, action: () => { logout(); navigate(routes.landing); }, isSignOut: true },
  ];

  const handleCreateProjectSubmit = async (e?: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!teamName || !projectTitle) {
      toast.error("Please fill in required fields");
      return;
    }
    setIsCreating(true);
    try {
      const res = await registerProject({
        Teamname: teamName,
        projectTitle: projectTitle,
        projectCategory: projectCategory,
      });
      if (res.data) {
        toast.success("Project created successfully!");
        setShowCreateModal(false);
        setTeamName("");
        setProjectTitle("");
        setProjectCategory("");
        queryClient.invalidateQueries({ queryKey: ["projects"] });
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to create project");
    } finally {
      setIsCreating(false);
    }
  };

  const userInitials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || "MA";

  return (
    <>
      <aside 
        className="h-screen w-20 fixed left-0 top-0 z-50 flex flex-col items-center border-r"
        style={{ backgroundColor: colors.background, borderColor: colors.border }}
      >
        {/* Top-left spacer (h-16) to align with Header height */}
        <div className="h-16 flex-shrink-0" />

        {/* Navigation */}
        <nav className="flex-1 flex flex-col items-center w-full px-2 py-4 overflow-y-auto overflow-x-hidden no-scrollbar">
          {menuItems.map((item) => (
            <MenuItem 
              key={item.name} 
              item={item} 
              isActive={location.pathname === item.href} 
            />
          ))}
        </nav>

        {/* Project Action Buttons */}
        <div className="py-4 space-y-3 w-full flex flex-col items-center border-t" style={{ borderColor: colors.divider }}>
          {/* Join Project */}
          <button
            onClick={() => setPaidFeatureModal('joinProject')}
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-all hover:bg-black/5 cursor-pointer"
            title="Join Project"
          >
            <UserPlus className="w-5 h-5" style={{ color: colors.espresso }} />
          </button>
          
          {/* Create Project */}
          <button
            onClick={() => setPaidFeatureModal('createProject')}
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-all hover:bg-black/5 cursor-pointer"
            title="Create Project"
          >
            <FolderPlus className="w-5 h-5" style={{ color: colors.espresso }} />
          </button>
        </div>

        {/* Footer Profile Section */}
        <div className="pb-6 w-full flex flex-col items-center border-t pt-4" style={{ borderColor: colors.divider }}>
           <div ref={userButtonRef} className="relative mb-4">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-all active:scale-95 group overflow-hidden relative"
                style={{ backgroundColor: "transparent" }}
              >
                <div className="relative">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold uppercase tracking-tighter"
                    style={{ background: "linear-gradient(135deg, rgb(153, 51, 0), rgb(204, 68, 0))", color: "rgb(255, 253, 245)" }}
                  >
                    {userInitials}
                  </div>
                  {/* Visual indicator for online/active status */}
                  <div 
                    className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2" 
                    style={{ backgroundColor: colors.success, borderColor: colors.background }}
                  />
                </div>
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
               <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">{displayRoleLabel}</p>
               <p className="text-sm font-bold truncate" style={{ color: colors.espresso }}>{user?.name || user?.email}</p>
            </div>
            
            <div className="space-y-1 px-2">
              {userMenuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setShowUserMenu(false);
                    if ('action' in item && item.action) {
                      item.action();
                    } else if ('href' in item && item.href) {
                      navigate(item.href);
                    }
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:bg-black/5 text-left font-sans"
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

      {/* Modals */}
      <PaidFeatureModal
        isOpen={Boolean(paidFeatureModal)}
        onClose={() => setPaidFeatureModal(null)}
        feature={paidFeatureModal || 'createProject'}
      />

      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        teamName={teamName}
        setTeamName={setTeamName}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectCategory={projectCategory}
        setProjectCategory={setProjectCategory}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
        handleCreateProjectSubmit={handleCreateProjectSubmit}
      />

      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
        setUserHasProjects={(hasProjects) => {
          if (hasProjects) {
            queryClient.invalidateQueries({ queryKey: ["projects"] });
          }
        }}
      />
    </>
  );
};

export default MentorAdvisorSidebar;
