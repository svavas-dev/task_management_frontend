import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Settings,
  Users,
  GraduationCap,
  Network,
  BookOpen,
  UserCheck,
  CalendarCheck,
  CheckSquare,
  MessageSquare,
  Activity,
  FileText,
  Award,
} from 'lucide-react';

interface CoordinatorSidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const navGroups = [
  {
    title: 'DASHBOARD',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    ],
  },
  {
    title: 'PROGRAM MANAGEMENT',
    items: [
      { id: 'program_setup', label: 'Program Setup', icon: Settings },
      { id: 'stakeholders', label: 'Stakeholders', icon: Users },
    ],
  },
  {
    title: 'PARTICIPANTS & TEAMS',
    items: [
      { id: 'students', label: 'Student Management', icon: GraduationCap },
      { id: 'teams', label: 'Team Formation', icon: Network },
      { id: 'mentors', label: 'Mentorship', icon: UserCheck },
    ],
  },
  {
    title: 'ACADEMICS',
    items: [
      { id: 'problems', label: 'Problem Repository', icon: BookOpen },
      { id: 'milestones', label: 'Milestones & Rubrics', icon: CalendarCheck },
      { id: 'evaluations', label: 'Evaluations', icon: CheckSquare },
    ],
  },
  {
    title: 'OPERATIONS & COMPLIANCE',
    items: [
      { id: 'communication', label: 'Communication', icon: MessageSquare },
      { id: 'monitoring', label: 'Monitoring & Intervention', icon: Activity },
      { id: 'reports', label: 'Reports & Evidence', icon: FileText },
      { id: 'certificates', label: 'Certificates', icon: Award },
    ],
  },
];

const CoordinatorSidebar: React.FC<CoordinatorSidebarProps> = ({
  activeView,
  setActiveView,
}) => {
  return (
    <div className="w-64 h-full bg-[#FFFDF8] border-r border-[#E8DFD1] flex flex-col py-6 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
      {navGroups.map((group, groupIdx) => (
        <div key={groupIdx} className="mb-6 px-4">
          <h4 className="text-[10px] font-black text-[#A39A8D] uppercase tracking-wider mb-3 px-2">
            {group.title}
          </h4>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-semibold relative overflow-hidden group ${
                    isActive
                      ? 'bg-[#E3EFE8] text-[#435C4A]'
                      : 'text-[#6E6259] hover:bg-[#F4F1EA] hover:text-[#2A2B2A]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-[#688E75] rounded-r"
                      initial={false}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className={`w-4 h-4 z-10 transition-colors ${isActive ? 'text-[#688E75]' : 'text-[#8B7E74] group-hover:text-[#435C4A]'}`} />
                  <span className="z-10 text-left flex-1">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CoordinatorSidebar;
