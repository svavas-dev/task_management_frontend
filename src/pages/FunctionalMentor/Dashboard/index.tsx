// src/pages/FunctionalMentor/Dashboard/index.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Award, ShieldCheck, Bell, MessageSquare, PieChart, ArrowUpRight } from 'lucide-react';
import { routes } from '@/config/routes';

// Components
import OverviewTab from '@/pages/FunctionalMentor/Dashboard/overviewTab';

const colors = {
  espresso: '#2C1810',
  weatheredSaddle: '#8B5A2B',
  desertSaddle: '#C66B3D',
  cream: '#FDF6E9',
  beige: '#FAF3E5'
};

const QuickActionCard = ({ title, icon: Icon, description, href }: any) => {
  const navigate = useNavigate();
  return (
    <button 
      onClick={() => navigate(href)}
      className="p-6 rounded-3xl border bg-white shadow-sm hover:shadow-xl transition-all group text-left border-transparent hover:border-orange-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-50 group-hover:bg-orange-50 transition-colors">
          <Icon className="w-6 h-6 text-gray-400 group-hover:text-orange-500 transition-colors" />
        </div>
        <div className="p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity bg-orange-100 text-orange-600">
           <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>
      <h3 className="font-bold text-lg mb-1" style={{ color: colors.espresso }}>{title}</h3>
      <p className="text-xs font-medium" style={{ color: colors.weatheredSaddle }}>{description}</p>
    </button>
  );
};

const MentorDashboardContent: React.FC = () => {
  return (
    <div className="min-h-screen">
      <div className="max-w-[2000px] mx-auto">
        
        {/* Welcome Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex items-center justify-between"
        >
          <div className="flex items-center space-x-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl" 
                 style={{ backgroundColor: colors.espresso }}>
              <Award className="w-8 h-8" style={{ color: colors.cream }} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight lowercase first-letter:uppercase" 
                  style={{ color: colors.espresso }}>
                Mentor Control Center
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <p className="text-sm font-bold opacity-80" style={{ color: colors.weatheredSaddle }}>
                   Industry Architecture Lead
                </p>
                <div className="w-1 h-1 rounded-full bg-orange-400" />
                <p className="text-xs font-bold" style={{ color: colors.desertSaddle }}>
                   Dr. Sarah Chen
                </p>
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
             <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Project Status</p>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                   <p className="text-xs font-bold" style={{ color: colors.espresso }}>Systems Online</p>
                </div>
             </div>
          </div>
        </motion.div>

        {/* Quick Entrance Access */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
           <QuickActionCard 
              title="Action Governance" 
              icon={ShieldCheck} 
              description="Verify architectural compliance and logs." 
              href={routes.mentorGovernance}
           />
           <QuickActionCard 
              title="Activity Feed" 
              icon={Bell} 
              description="Review mentions and critical project alerts." 
              href={routes.mentorNotifications}
           />
           <QuickActionCard 
              title="Messaging" 
              icon={MessageSquare} 
              description="Connect with project leads and team members." 
              href={routes.mentorCommunication}
           />
           <QuickActionCard 
              title="Impact Analytics" 
              icon={PieChart} 
              description="Analyze your advisory footprint over time." 
              href={routes.mentorDashboard + "/analytics"}
           />
        </div>

        {/* Overview section */}
        <div className="min-h-[500px]">
           <OverviewTab colors={colors} />
        </div>
      </div>
    </div>
  );
};

export default MentorDashboardContent;
