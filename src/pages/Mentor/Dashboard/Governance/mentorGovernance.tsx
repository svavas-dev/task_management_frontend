// src/pages/FunctionalMentor/Dashboard/Governance/mentorGovernance.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, AlertTriangle, FileCheck, Search, Filter, ArrowRight } from 'lucide-react';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const GovernancePage: React.FC = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 text-black">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: colors.espresso }}>Action Governance</h1>
          <p className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>Compliance monitoring and architecture verification logs</p>
        </div>
        
        <div className="flex gap-2">
           <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
              <input type="text" placeholder="Search logs..." className="h-11 pl-10 pr-4 rounded-xl border bg-white focus:outline-none w-64 shadow-sm" />
           </div>
           <button className="h-11 px-4 rounded-xl border bg-white flex items-center gap-2 font-bold text-xs shadow-sm">
              <Filter className="w-4 h-4" /> Filter
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         {[
           { label: 'Critical Conflicts', value: '03', icon: AlertTriangle, color: '#E53E3E' },
           { label: 'Active Verifications', value: '12', icon: ShieldCheck, color: colors.forest },
           { label: 'Policy Updates', value: '08', icon: FileCheck, color: colors.weatheredSaddle },
         ].map((stat) => (
           <div key={stat.label} className="p-6 rounded-3xl border bg-white shadow-sm flex items-center gap-6">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${stat.color}10` }}>
                 <stat.icon className="w-7 h-7" style={{ color: stat.color }} />
              </div>
              <div>
                 <p className="text-2xl font-bold" style={{ color: colors.espresso }}>{stat.value}</p>
                 <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: colors.weatheredSaddle }}>{stat.label}</p>
              </div>
           </div>
         ))}
      </div>

      <div className="rounded-3xl border bg-white shadow-xl overflow-hidden" style={{ borderColor: 'rgba(139, 105, 73, 0.1)' }}>
         <div className="overflow-x-auto no-scrollbar">
            <table className="w-full">
               <thead>
                  <tr className="border-b" style={{ backgroundColor: 'rgba(139, 105, 73, 0.02)' }}>
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Entity / Project</th>
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Policy Trigger</th>
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Status</th>
                     <th className="px-8 py-4 text-left text-[10px] font-bold uppercase tracking-widest opacity-40">Timeline</th>
                     <th className="px-8 py-4 text-right"></th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100 flex items-center justify-center font-bold text-xs" style={{ color: colors.espresso }}>AZ</div>
                             <div>
                                <p className="text-sm font-bold" style={{ color: colors.espresso }}>Alpha Zero Build</p>
                                <p className="text-[10px] opacity-60">Architecture V1.4</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <span className="px-3 py-1 rounded-full text-[10px] font-bold border" 
                                style={{ backgroundColor: i === 1 ? '#FFF5F5' : '#F0FFF4', borderColor: i === 1 ? '#FED7D7' : '#C6F6D5', color: i === 1 ? '#C53030' : '#2F855A' }}>
                             {i === 1 ? 'NIC Conflict' : 'Structure Valid'}
                          </span>
                       </td>
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                             <div className={`w-1.5 h-1.5 rounded-full ${i === 1 ? 'bg-red-500' : 'bg-green-500'}`} />
                             <p className="text-xs font-bold">{i === 1 ? 'Action Required' : 'Verified'}</p>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <p className="text-xs font-medium">Oct 24, 2024</p>
                       </td>
                       <td className="px-8 py-6 text-right">
                          <button className="p-2 rounded-lg hover:bg-gray-100">
                             <ArrowRight className="w-4 h-4 opacity-40" />
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
         <div className="p-4 bg-gray-50 flex items-center justify-center">
            <button className="text-xs font-bold" style={{ color: colors.weatheredSaddle }}>Load More History</button>
         </div>
      </div>
    </motion.div>
  );
};

export default GovernancePage;
