// src/pages/FunctionalMentor/Advisory/designReview.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileSearch, 
  Tag, 
  CheckCircle2, 
  XCircle, 
  Info, 
  ChevronRight, 
  Layers,
  Search,
  Check
} from 'lucide-react';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const DesignReview: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const pendingReviews = [
    { id: 1, name: "Nexus Core API", sector: "FinTech", status: "NIC-64 Mapping", tech: "Rust / PostgreSQL" },
    { id: 2, name: "Alpha Zero Build", sector: "AgriTech", status: "Structural Integrity", tech: "React / Node.js" },
    { id: 3, name: "Sentinel Watch", sector: "CyberSec", status: "Policy Verification", tech: "Python / AWS" },
  ];

  const nicTags = [
    { code: "62.01", label: "Computer Programming Activities" },
    { code: "62.02", label: "Computer Consultancy" },
    { code: "63.11", label: "Data Processing & Hosting" },
    { code: "70.22", label: "Business Management Services" },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 text-black">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: colors.espresso }}>Design Review Module</h1>
          <p className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>Validate project architecture and enforce NIC-level classification standards</p>
        </div>
        
        <div className="flex gap-2">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
              <input type="text" placeholder="Search archive..." className="h-11 pl-10 pr-4 rounded-xl border bg-white focus:outline-none w-64 shadow-sm" />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
         {/* Pending List */}
         <div className="col-span-12 lg:col-span-4 space-y-4">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 px-4">Pending Verifications</h2>
            {pendingReviews.map((project) => (
              <button 
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className={`w-full text-left p-6 rounded-3xl border transition-all ${
                  selectedProject?.id === project.id 
                  ? 'bg-espresso shadow-2xl border-espresso translate-x-2' 
                  : 'bg-white hover:border-orange-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                   <div className={`p-2 rounded-lg ${selectedProject?.id === project.id ? 'bg-white/10' : 'bg-gray-50'}`}>
                      <FileSearch className={`w-5 h-5 ${selectedProject?.id === project.id ? 'text-white' : 'text-gray-400'}`} />
                   </div>
                   <div className={`px-2 py-1 rounded-md text-[8px] font-bold uppercase tracking-widest ${selectedProject?.id === project.id ? 'bg-white/20 text-white' : 'bg-orange-50 text-orange-600'}`}>
                      {project.status}
                   </div>
                </div>
                <h3 className={`font-bold text-sm mb-1 ${selectedProject?.id === project.id ? 'text-white' : 'text-espresso'}`}>{project.name}</h3>
                <p className={`text-[10px] font-medium opacity-60 ${selectedProject?.id === project.id ? 'text-white' : 'text-weatheredSaddle'}`}>
                   Sector: {project.sector} • {project.tech}
                </p>
              </button>
            ))}
         </div>

         {/* Review Area */}
         <div className="col-span-12 lg:col-span-8">
            <AnimatePresence mode="wait">
               {!selectedProject ? (
                 <motion.div 
                   key="empty"
                   initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                   className="h-full min-h-[500px] border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center p-12 text-center"
                   style={{ borderColor: 'rgba(139, 105, 73, 0.1)' }}
                 >
                    <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-6">
                       <Layers className="w-10 h-10 text-gray-200" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Select a build to begin review</h3>
                    <p className="text-sm opacity-40 max-w-xs">You must verify architectural integrity before the team can proceed to Phase 2.</p>
                 </motion.div>
               ) : (
                 <motion.div 
                   key="content"
                   initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
                   className="bg-white rounded-[2rem] border shadow-xl p-10 h-full"
                 >
                    <div className="flex items-start justify-between mb-10">
                       <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#F59E0B] mb-2">Active Review</p>
                          <h2 className="text-3xl font-bold" style={{ color: colors.espresso }}>{selectedProject.name}</h2>
                       </div>
                       <button className="flex items-center gap-2 text-xs font-bold opacity-40 hover:opacity-100 transition-opacity">
                          View Documentation <ChevronRight className="w-4 h-4" />
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                       <div className="space-y-8">
                          {/* NIC Tagging */}
                          <div>
                             <h4 className="flex items-center gap-2 text-sm font-bold mb-4">
                                <Tag className="w-4 h-4 text-[#F59E0B]" /> NIC Classification Assessment
                             </h4>
                             <div className="space-y-2">
                                {nicTags.map((tag) => (
                                  <label key={tag.code} className="flex items-center gap-3 p-3 rounded-xl border bg-gray-50 cursor-pointer hover:bg-white transition-colors">
                                     <input type="checkbox" className="w-4 h-4 accent-orange-500" />
                                     <div>
                                        <p className="text-xs font-bold">{tag.code}</p>
                                        <p className="text-[10px] opacity-60 leading-none">{tag.label}</p>
                                     </div>
                                  </label>
                                ))}
                             </div>
                          </div>

                          {/* Compliance Flags */}
                          <div>
                             <h4 className="flex items-center gap-2 text-sm font-bold mb-4">
                                <CheckCircle2 className="w-4 h-4 text-green-500" /> Integrity Verification
                             </h4>
                             <div className="space-y-3">
                                {['Database Schema Normalized', 'API Endpoints Standardized', 'Authentication Logic Verified'].map((check) => (
                                  <div key={check} className="flex items-center justify-between text-xs font-medium p-2 border-b">
                                     <span className="opacity-60">{check}</span>
                                     <Check className="w-4 h-4 text-green-500" />
                                  </div>
                                ))}
                             </div>
                          </div>
                       </div>

                       <div className="space-y-6">
                          <div className="p-6 rounded-2xl bg-[#FFF9F0] border border-[#F3E5D5]">
                             <div className="flex items-center gap-2 mb-4">
                                <Info className="w-4 h-4 text-orange-500" />
                                <h4 className="text-xs font-bold uppercase tracking-widest">Mentor's Note</h4>
                             </div>
                             <textarea 
                               placeholder="Enter your architectural feedback here..."
                               className="w-full h-40 p-4 rounded-xl border-none bg-white text-xs font-medium focus:ring-2 focus:ring-orange-200 outline-none"
                             />
                          </div>
                          
                          <div className="flex gap-4">
                             <button className="flex-1 h-14 rounded-2xl bg-espresso text-white font-bold text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2">
                                <CheckCircle2 className="w-5 h-5" /> Approve Build
                             </button>
                             <button className="px-6 h-14 rounded-2xl border bg-white text-red-600 font-bold transition-all active:scale-95 flex items-center justify-center">
                                <XCircle className="w-5 h-5" />
                             </button>
                          </div>
                       </div>
                    </div>
                 </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>
    </motion.div>
  );
};

export default DesignReview;
