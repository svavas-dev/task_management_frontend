// src/pages/FunctionalMentor/Dashboard/Notifications/mentorNotifications.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldAlert, 
  MessageCircle, 
  Award, 
  Clock,
  Filter,
  CheckCheck
} from 'lucide-react';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const NotificationItem = ({ icon: Icon, title, content, type, time }: any) => {
  const typeStyles: any = {
    alert: { bg: `${colors.desertSaddle}10`, border: `${colors.desertSaddle}30`, text: colors.desertSaddle },
    message: { bg: `${colors.weatheredSaddle}10`, border: `${colors.weatheredSaddle}30`, text: colors.weatheredSaddle },
    success: { bg: `${colors.forest}10`, border: `${colors.forest}30`, text: colors.forest },
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }} 
      animate={{ opacity: 1, x: 0 }}
      className="p-6 rounded-3xl border mb-4 shadow-sm transition-all hover:shadow-md cursor-pointer group"
      style={{ backgroundColor: 'white', borderColor: `${colors.weatheredSaddle}10` }}
    >
      <div className="flex gap-5">
        <div className="w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center" 
             style={{ backgroundColor: typeStyles[type].bg }}>
          <Icon className="w-6 h-6" style={{ color: typeStyles[type].text }} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-bold text-lg" style={{ color: colors.espresso }}>{title}</h4>
            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1" style={{ color: colors.weatheredSaddle }}>
              <Clock className="w-3 h-3" /> {time}
            </span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: colors.weatheredSaddle }}>{content}</p>
        </div>
      </div>
    </motion.div>
  );
};

const MentorNotifications: React.FC = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: colors.espresso }}>Activity Feed</h1>
          <p style={{ color: colors.weatheredSaddle }}>Stay updated with project governance and advisory alerts</p>
        </div>
        <div className="flex gap-2">
          <button className="p-3 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all hover:bg-white" 
                  style={{ color: colors.espresso, borderColor: `${colors.weatheredSaddle}20` }}>
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="p-3 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all hover:bg-white" 
                  style={{ color: colors.espresso, borderColor: `${colors.weatheredSaddle}20` }}>
            <CheckCheck className="w-4 h-4" /> Mark as Read
          </button>
        </div>
      </div>

      <div className="max-w-4xl">
        <NotificationItem 
          icon={ShieldAlert}
          title="Governance Violation"
          content="Critical architecture conflict detected in 'Alpha Zero Build'. A review is required to align with industry NIC standards."
          type="alert"
          time="2 HOURS AGO"
        />
        <NotificationItem 
          icon={MessageCircle}
          title="New Feedback Mention"
          content="Dev Team 4 mentioned you in the sprint planning channel regarding NIC tagging implementation."
          type="message"
          time="4 HOURS AGO"
        />
        <NotificationItem 
          icon={Award}
          title="Advisory Milestone"
          content="Congratulations! Your advisory for 'Green Energy Portal' has successfully guided the team to project completion."
          type="success"
          time="YESTERDAY"
        />
        <NotificationItem 
          icon={ShieldAlert}
          title="Security Update"
          content="Anti-leaking measures have been automatically updated for all projects under your advisory."
          type="alert"
          time="2 DAYS AGO"
        />
      </div>
    </motion.div>
  );
};

export default MentorNotifications;
