// src/pages/FunctionalMentor/Advisory/directives.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Send, Clock, BookOpen, AlertOctagon, MoreVertical, Plus } from 'lucide-react';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const MentorDirectives: React.FC = () => {
  const directives = [
    { id: '#DIR-042', project: 'Nexus Core', task: 'Migrate Session Storage to Redis Cluster', priority: 'High', status: 'In Progress', date: 'Oct 24, 2024' },
    { id: '#DIR-039', project: 'Alpha Zero', task: 'Enforce Schema Validation on Payload v4', priority: 'Critical', status: 'Implemented', date: 'Oct 20, 2024' },
    { id: '#DIR-035', project: 'Sentinel Watch', task: 'implement Zero-Trust Auth Handlers', priority: 'High', status: 'Pending Review', date: 'Oct 18, 2024' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 text-black">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: colors.espresso }}>Strategic Directives</h1>
          <p className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>Issue mandatory architectural corrections and track cross-project implementation</p>
        </div>
        
        <button className="h-12 px-6 rounded-2xl bg-espresso text-white flex items-center gap-2 font-bold text-sm shadow-xl transition-all active:scale-95 group">
           <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
           New Directive
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
         {[
           { label: 'Pending Action', value: '04', color: '#F59E0B' },
           { label: 'Completed Today', value: '12', color: '#10B981' },
           { label: 'Critical Overdue', value: '01', color: '#EF4444' },
         ].map((stat) => (
           <div key={stat.label} className="p-8 rounded-[2rem] border bg-white shadow-sm">
              <p className="text-4xl font-bold mb-2" style={{ color: colors.espresso }}>{stat.value}</p>
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: stat.color }} />
                 <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">{stat.label}</p>
              </div>
           </div>
         ))}
      </div>

      <div className="rounded-[2rem] border bg-white shadow-xl overflow-hidden">
         <div className="p-8 border-b bg-gray-50/50 flex items-center justify-between">
            <h3 className="font-bold text-lg" style={{ color: colors.espresso }}>Directive Registry</h3>
            <div className="flex gap-4">
               <button className="flex items-center gap-2 text-xs font-bold opacity-40 hover:opacity-80"><BookOpen className="w-4 h-4" /> Policy Guide</button>
               <button className="flex items-center gap-2 text-xs font-bold opacity-40 hover:opacity-80"><Clock className="w-4 h-4" /> History</button>
            </div>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full">
               <thead>
                  <tr className="border-b">
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Ref ID / Project</th>
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Directive Goal</th>
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Priority</th>
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Team Status</th>
                     <th className="px-8 py-4"></th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                  {directives.map((dir) => (
                    <tr key={dir.id} className="hover:bg-gray-50/50 transition-colors group">
                       <td className="px-8 py-8">
                          <p className="text-xs font-bold text-orange-600 mb-1">{dir.id}</p>
                          <p className="text-sm font-bold" style={{ color: colors.espresso }}>{dir.project}</p>
                       </td>
                       <td className="px-8 py-8">
                          <p className="text-sm font-bold max-w-xs leading-relaxed" style={{ color: colors.espresso }}>{dir.task}</p>
                          <p className="text-[10px] opacity-40 mt-1 font-medium">{dir.date}</p>
                       </td>
                       <td className="px-8 py-8">
                          <div className="flex items-center gap-2">
                             <AlertOctagon className={`w-4 h-4 ${dir.priority === 'Critical' ? 'text-red-500' : 'text-orange-500'}`} />
                             <span className="text-xs font-bold">{dir.priority}</span>
                          </div>
                       </td>
                       <td className="px-8 py-8">
                          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-bold tracking-wider uppercase border ${
                             dir.status === 'Implemented' ? 'bg-green-50 text-green-700 border-green-200' : 
                             dir.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                             'bg-orange-50 text-orange-700 border-orange-200'
                          }`}>
                             {dir.status}
                          </span>
                       </td>
                       <td className="px-8 py-8 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button className="p-2 rounded-lg hover:bg-white shadow-sm border"><Send className="w-4 h-4 text-gray-400" /></button>
                             <button className="p-2 rounded-lg hover:bg-white shadow-sm border"><MoreVertical className="w-4 h-4 text-gray-400" /></button>
                          </div>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </motion.div>
  );
};

export default MentorDirectives;
