// src/pages/FunctionalMentor/Advisory/mentorAdvisory.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, 
  ShieldCheck, 
  FileSearch, 
  Zap, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { routes } from '@/config/routes';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const AdvisoryCard = ({ title, value, icon: Icon, color, description, href }: any) => {
  const navigate = useNavigate();
  return (
    <div className="p-8 rounded-[2rem] border bg-white shadow-sm flex flex-col justify-between group h-full transition-all hover:shadow-xl hover:border-orange-200">
      <div>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110" 
             style={{ backgroundColor: `${color}10` }}>
          <Icon className="w-7 h-7" style={{ color: color }} />
        </div>
        <h3 className="text-xl font-bold mb-2 lowercase first-letter:uppercase" style={{ color: colors.espresso }}>{title}</h3>
        <p className="text-xs font-medium leading-relaxed mb-6" style={{ color: colors.weatheredSaddle }}>{description}</p>
      </div>
      <div>
        <p className="text-3xl font-bold mb-6" style={{ color: colors.espresso }}>{value}</p>
        <button 
          onClick={() => navigate(href)}
          className="w-full h-12 rounded-xl flex items-center justify-center gap-2 font-bold text-xs transition-all active:scale-95 border"
          style={{ borderColor: 'rgba(139, 105, 73, 0.15)', color: colors.espresso }}
        >
          View Detailed Module <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const MentorAdvisory: React.FC = () => {
  const activeProjects = [
    { name: "Global Supply Chain V3", status: "Critical Review", load: "85%" },
    { name: "Alpha Zero Build", status: "Design Validation", load: "40%" },
    { name: "Nexus Core API", status: "Compliance Check", load: "12%" },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 text-black">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: colors.espresso }}>Advisory Command</h1>
          <p className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>Centralized monitoring and strategic task management for assigned projects</p>
        </div>
        
        <div className="p-4 rounded-2xl bg-white border shadow-sm flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
              <Activity className="w-5 h-5 text-orange-500" />
           </div>
           <div>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Advisory Load</p>
              <p className="text-sm font-bold" style={{ color: colors.espresso }}>Moderate (3/5)</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
         <AdvisoryCard 
            title="Design Reviews" 
            value="14" 
            icon={FileSearch} 
            color="#3B82F6" 
            description="Verify structural integrity and perform NIC tagging for incoming project architectures."
            href={routes.mentorDesignReview}
         />
         <AdvisoryCard 
            title="Strategic Directives" 
            value="06" 
            icon={Zap} 
            color="#F59E0B" 
            description="Issue mandatory architectural instructions and monitor team implementation status."
            href={routes.mentorDirectives}
         />
         <AdvisoryCard 
            title="Governance Checks" 
            value="03" 
            icon={ShieldCheck} 
            color="#10B981" 
            description="Audit project compliance against industry policy and internal benchmarks."
            href={routes.mentorGovernance}
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         <div className="lg:col-span-8">
            <div className="p-8 rounded-[2rem] border bg-white shadow-sm overflow-hidden">
               <h2 className="text-lg font-bold mb-8" style={{ color: colors.espresso }}>Assigned Projects Pipeline</h2>
               <div className="space-y-4">
                  {activeProjects.map((project) => (
                    <div key={project.name} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-transparent hover:border-orange-200 transition-all cursor-pointer">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-white border flex items-center justify-center font-bold text-xs shadow-sm">
                             {project.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                             <p className="text-sm font-bold" style={{ color: colors.espresso }}>{project.name}</p>
                             <div className="flex items-center gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full ${project.status === 'Critical Review' ? 'bg-red-500' : 'bg-green-500'}`} />
                                <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">{project.status}</p>
                             </div>
                          </div>
                       </div>
                       <div className="flex items-center gap-8">
                          <div className="text-right hidden sm:block">
                             <p className="text-[10px] font-bold opacity-40 uppercase mb-1">Impact Load</p>
                             <div className="w-24 h-1.5 rounded-full bg-gray-200">
                                <div className="h-full rounded-full bg-orange-400" style={{ width: project.load }} />
                             </div>
                          </div>
                          <button className="p-2 rounded-lg hover:bg-white shadow-sm transition-all border border-transparent hover:border-orange-100">
                             <ArrowRight className="w-4 h-4 opacity-40" />
                          </button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
         </div>

         <div className="lg:col-span-4">
            <div className="p-8 rounded-[2rem] border bg-white shadow-sm h-full">
               <h2 className="text-lg font-bold mb-6" style={{ color: colors.espresso }}>Activity Stream</h2>
               <div className="space-y-6">
                  {[
                    { type: 'alert', text: 'Critical NIC Conflict in Global Supply Chain V3', time: '14m ago', icon: AlertCircle, color: '#EF4444' },
                    { type: 'check', text: 'Directive #04 implemented by Dev Team', time: '2h ago', icon: CheckCircle2, color: '#10B981' },
                    { type: 'clock', text: 'Scheduled Sync: Architecture Board', time: 'Tomorrow, 10 AM', icon: Clock, color: '#6366F1' },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                       <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center" style={{ backgroundColor: `${item.color}10` }}>
                          <item.icon className="w-4 h-4" style={{ color: item.color }} />
                       </div>
                       <div>
                          <p className="text-xs font-bold leading-snug" style={{ color: colors.espresso }}>{item.text}</p>
                          <p className="text-[10px] opacity-40 font-medium mt-1">{item.time}</p>
                       </div>
                    </div>
                  ))}
               </div>
               <button className="w-full mt-10 py-3 rounded-xl border border-dashed text-xs font-bold opacity-40 hover:opacity-100 transition-opacity">
                  View Full History
               </button>
            </div>
         </div>
      </div>
    </motion.div>
  );
};

export default MentorAdvisory;
