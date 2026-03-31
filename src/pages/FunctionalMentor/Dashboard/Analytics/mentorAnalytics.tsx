// src/pages/FunctionalMentor/Dashboard/Analytics/mentorAnalytics.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Activity, 
  Target, 
  Users, 
  ShieldCheck,
  Zap,
  Briefcase
} from 'lucide-react';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const StatCard = ({ icon: Icon, label, value, trend, color }: any) => (
  <div className="p-6 rounded-3xl border shadow-sm" style={{ backgroundColor: 'white', borderColor: `${colors.weatheredSaddle}10` }}>
    <div className="flex items-center justify-between mb-4">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${color}10` }}>
        <Icon className="w-6 h-6" style={{ color: color }} />
      </div>
      <div className="text-xs font-bold px-2 py-1 rounded-full bg-green-50 text-green-600">+{trend}%</div>
    </div>
    <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{value}</div>
    <div className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>{label}</div>
  </div>
);

const MentorAnalytics: React.FC = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 text-black">
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: colors.espresso }}>Advisory Insights</h1>
        <p style={{ color: colors.weatheredSaddle }}>Real-time performance metrics and project ecosystem health</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={Activity} label="Advisory Velocity" value="84%" trend="12" color={colors.desertSaddle} />
        <StatCard icon={ShieldCheck} label="Governance Match" value="98.2%" trend="5" color={colors.forest} />
        <StatCard icon={Target} label="NIC Tag Accuracy" value="91%" trend="8" color={colors.weatheredSaddle} />
        <StatCard icon={Users} label="Team Engagement" value="76%" trend="15" color={colors.espresso} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
         <div className="p-8 rounded-3xl border min-h-[400px]" style={{ backgroundColor: 'white', borderColor: `${colors.weatheredSaddle}10` }}>
            <div className="flex items-center justify-between mb-8">
               <h3 className="font-bold text-lg" style={{ color: colors.espresso }}>Impact Over Time</h3>
               <TrendingUp className="w-5 h-5" style={{ color: colors.weatheredSaddle }} />
            </div>
            {/* Simulated Chart */}
            <div className="flex items-end justify-between h-48 gap-2">
               {[40, 70, 45, 90, 65, 80, 55, 95].map((h, i) => (
                 <motion.div 
                   key={i} 
                   initial={{ height: 0 }} 
                   animate={{ height: `${h}%` }} 
                   className="w-full rounded-t-lg transition-all hover:opacity-80" 
                   style={{ backgroundColor: i % 2 === 0 ? colors.desertSaddle : colors.espresso }} 
                 />
               ))}
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold" style={{ color: colors.weatheredSaddle }}>
               <span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span><span>JUL</span><span>AUG</span>
            </div>
         </div>

         <div className="space-y-6">
            <div className="p-8 rounded-3xl border flex items-center gap-6 shadow-sm bg-white" style={{ borderColor: `${colors.weatheredSaddle}10` }}>
               <div className="w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 shadow-lg" style={{ backgroundColor: colors.espresso }}>
                  <Zap className="w-8 h-8 text-white" />
               </div>
               <div>
                  <h4 className="font-bold text-xl" style={{ color: colors.espresso }}>Strategic Efficiency</h4>
                  <p className="text-sm" style={{ color: colors.weatheredSaddle }}>You are operating at 15% higher efficiency than the network average.</p>
               </div>
            </div>

            <div className="p-8 rounded-3xl border flex items-center gap-6 shadow-sm bg-white" style={{ borderColor: `${colors.weatheredSaddle}10` }}>
               <div className="w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 shadow-lg" style={{ backgroundColor: colors.desertSaddle }}>
                  <Briefcase className="w-8 h-8 text-white" />
               </div>
               <div>
                  <h4 className="font-bold text-xl" style={{ color: colors.espresso }}>Project Portfolio</h4>
                  <p className="text-sm" style={{ color: colors.weatheredSaddle }}>Managing 12 high-impact architecture reviews this month.</p>
               </div>
            </div>
         </div>
      </div>
    </motion.div>
  );
};

export default MentorAnalytics;
