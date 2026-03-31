// src/pages/FunctionalMentor/Dashboard/communicationTab.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Video, 
  Calendar as CalendarIcon
} from 'lucide-react';
import MessagingSystem from '@/pages/FunctionalMentor/Dashboard/Communication/MessagingSystem';

interface CommunicationTabProps {
  colors: any;
}

const CommunicationTab: React.FC<CommunicationTabProps> = ({ colors }) => {
  const [activeSubTab, setActiveSubTab] = useState<'messaging' | 'video' | 'calendar'>('messaging');

  const subTabs = [
    { id: 'messaging' as const, label: 'Omni-Channel Messaging', icon: MessageSquare, badge: '12' },
    { id: 'video' as const, label: 'Video Consultations', icon: Video, badge: 'Live' },
    { id: 'calendar' as const, label: 'Team Calendars', icon: CalendarIcon, badge: 'New' },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-4 p-2 rounded-2xl shadow-sm border" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className="flex items-center space-x-3 px-5 py-3 rounded-xl transition-all relative group overflow-hidden"
              style={{ 
                backgroundColor: isActive ? colors.espresso : 'transparent',
                color: isActive ? colors.cream : colors.weatheredSaddle
              }}
            >
              <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'scale-110' : ''}`} />
              <div className="flex flex-col items-start">
                 <span className="text-xs font-bold leading-none">{tab.label}</span>
                 <span className={`text-[9px] mt-1 font-medium ${isActive ? 'text-orange-300' : 'text-orange-600'}`}>
                    {tab.id === 'messaging' ? 'DMs, Global & Team' : 
                     tab.id === 'video' ? 'One-on-One calls' : 'Project Timelines'}
                 </span>
              </div>
              {tab.badge && !isActive && (
                 <span className="absolute top-2 right-2 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-600"></span>
                 </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Dynamic Content Area */}
      <motion.div
        key={activeSubTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeSubTab === 'messaging' && <MessagingSystem colors={colors} />}
        
        {activeSubTab === 'video' && (
          <div className="h-[500px] rounded-2xl flex items-center justify-center relative overflow-hidden bg-grid-pattern shadow-inner" 
               style={{ backgroundColor: colors.cream, border: `2px dashed ${colors.weatheredSaddle}20` }}>
             <div className="text-center space-y-6 max-w-md p-8 relative z-10">
                <div className="inline-flex p-5 rounded-full bg-orange-500/10 mb-2">
                   <Video className="w-12 h-12 text-orange-600 animate-pulse-glow" />
                </div>
                <div>
                   <h3 className="text-xl font-bold" style={{ color: colors.espresso }}>Launch Video Consultation</h3>
                   <p className="text-sm mt-3 leading-relaxed" style={{ color: colors.weatheredSaddle }}>
                     Host secure, high-fidelity video calls directly within the mentor dashboard. 
                     Supports screen sharing, collaborative whiteboarding, and session recording.
                   </p>
                </div>
                <div className="flex gap-4 pt-4">
                   <button className="flex-1 py-3 rounded-xl font-bold shadow-lg transition-all hover:scale-105" 
                           style={{ backgroundColor: colors.espresso, color: colors.cream }}>
                      Start Instant Call
                   </button>
                   <button className="flex-1 py-3 rounded-xl font-bold border transition-all hover:bg-white" 
                           style={{ borderColor: colors.weatheredSaddle, color: colors.espresso }}>
                      Schedule Later
                   </button>
                </div>
                <p className="text-[10px] font-medium uppercase tracking-[2px]" style={{ color: colors.weatheredSaddle }}>
                   Integrated with Team Calendar
                </p>
             </div>
             
             {/* Decorative Elements */}
             <div className="absolute top-10 left-10 w-24 h-24 bg-orange-500/5 rounded-full blur-3xl animate-float"></div>
             <div className="absolute bottom-10 right-10 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
          </div>
        )}

        {activeSubTab === 'calendar' && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border h-[500px] flex flex-col" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3">
                   <CalendarIcon className="w-6 h-6 text-orange-600" />
                   <div>
                      <h4 className="text-lg font-bold" style={{ color: colors.espresso }}>Project Timelines</h4>
                      <p className="text-xs" style={{ color: colors.weatheredSaddle }}>April 2026 Overview</p>
                   </div>
                </div>
                <div className="flex items-center space-x-2">
                   <button className="px-3 py-1.5 rounded-lg text-xs font-bold border" style={{ color: colors.weatheredSaddle, borderColor: `${colors.weatheredSaddle}20` }}>Day</button>
                   <button className="px-3 py-1.5 rounded-lg text-xs font-bold border" style={{ color: colors.weatheredSaddle, borderColor: `${colors.weatheredSaddle}20` }}>Week</button>
                   <button className="px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-500/10 text-orange-600" style={{ borderColor: 'transparent' }}>Month</button>
                </div>
             </div>
             
             <div className="flex-1 grid grid-cols-7 gap-px bg-gray-100 rounded-xl overflow-hidden border" style={{ borderColor: `${colors.weatheredSaddle}10` }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                   <div key={day} className="bg-gray-50 p-2 text-center text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>{day}</div>
                ))}
                {Array.from({ length: 35 }).map((_, i) => (
                   <div key={i} className="bg-white p-2 min-h-[60px] relative hover:bg-orange-50/30 transition-colors group cursor-pointer">
                      <span className="text-[10px] font-medium" style={{ color: i + 1 === 15 ? colors.desertSaddle : colors.weatheredSaddle }}>
                         {(i % 30) + 1}
                      </span>
                      {i + 1 === 15 && (
                         <div className="mt-1 p-1 rounded bg-orange-500/10 border-l-2 border-orange-500">
                            <p className="text-[8px] font-bold truncate" style={{ color: colors.espresso }}>Audit Prep</p>
                         </div>
                      )}
                      {i + 1 === 18 && (
                         <div className="mt-1 p-1 rounded bg-blue-500/10 border-l-2 border-blue-500">
                            <p className="text-[8px] font-bold truncate text-blue-800">Team Alpha Review</p>
                         </div>
                      )}
                   </div>
                ))}
             </div>

             <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                   <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>
                      <span className="text-[10px] font-bold" style={{ color: colors.weatheredSaddle }}>Governance Tasks</span>
                   </div>
                   <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                      <span className="text-[10px] font-bold" style={{ color: colors.weatheredSaddle }}>Project Sessions</span>
                   </div>
                </div>
                <div className="flex items-center -space-x-2">
                   {[1, 2, 3, 4].map(i => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-bold" 
                           style={{ backgroundColor: colors.weatheredSaddle, color: 'white' }}>
                        {String.fromCharCode(64 + i)}
                      </div>
                   ))}
                   <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[8px] font-bold" style={{ color: colors.weatheredSaddle }}>+8</div>
                </div>
             </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CommunicationTab;
