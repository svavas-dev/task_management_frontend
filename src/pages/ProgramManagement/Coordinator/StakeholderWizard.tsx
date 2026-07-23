import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, CheckCircle, Target, Users, Lightbulb, FileText, Check, ArrowRight } from "lucide-react";

interface Stakeholder {
  name: string;
  email: string;
}

interface StakeholderWizardProps {
  onSuccess: () => void;
}

const TARGET_ROLES = [
  { id: "dean", label: "Dean / Director" },
  { id: "hod", label: "Head of Departments (HODs)" },
  { id: "faculty", label: "Faculty Mentors" },
];

const STEPS = [
  { id: 1, title: "Key Stakeholders", icon: Users },
  { id: 2, title: "Student Upload", icon: FileText },
  { id: 3, title: "Team Formation", icon: Target },
  { id: 4, title: "Problem Statements", icon: Lightbulb },
  { id: 5, title: "Review & Initiate", icon: CheckCircle },
];

export default function StakeholderWizard({ onSuccess }: StakeholderWizardProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 5;
  const progressPercentage = (step / totalSteps) * 100;
  
  // State
  const [stakeholders, setStakeholders] = useState<Record<string, Stakeholder[]>>({
    dean: [{ name: "", email: "" }],
    hod: [{ name: "", email: "" }],
    faculty: [{ name: "", email: "" }],
  });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedStudents, setUploadedStudents] = useState<Stakeholder[]>([]);
  const [teamFormation, setTeamFormation] = useState({ startDate: "", endDate: "", minSize: "3", maxSize: "5", maxMentors: "1" });
  const [problemStatements, setProblemStatements] = useState({ startDate: "", endDate: "", allowProgramBased: true, allowSthitihCurated: true, allowStudentInnovation: false });

  const handleStakeholderChange = (roleId: string, index: number, field: "name" | "email", value: string) => {
    const updatedRole = [...stakeholders[roleId]];
    updatedRole[index] = { ...updatedRole[index], [field]: value };
    setStakeholders((prev) => ({ ...prev, [roleId]: updatedRole }));
  };

  const addStakeholder = (roleId: string) => {
    setStakeholders((prev) => ({ ...prev, [roleId]: [...prev[roleId], { name: "", email: "" }] }));
  };

  const handleMockUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setIsUploading(true);
      setTimeout(() => {
        setIsUploading(false);
        setUploadedStudents([
          { name: "Alice Johnson", email: "alice.j@university.edu" },
          { name: "Bob Smith", email: "bob.s@university.edu" },
          { name: "Charlie Davis", email: "charlie.d@university.edu" },
          { name: "Diana Prince", email: "diana.p@university.edu" },
        ]);
      }, 1500);
    }
  };

  const handleInitiate = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      onSuccess();
    }, 2000);
  };

  return (
    <div className="w-full flex flex-col md:flex-row h-auto min-h-[550px] rounded-[32px] overflow-hidden border border-[#DCD5CB] shadow-sm bg-white mx-auto max-w-6xl">
      
      {/* LEFT SIDEBAR (Taupe) */}
      <div className="w-full md:w-[320px] bg-[#EAE4D9] p-8 flex flex-col shrink-0">
        <h2 className="text-[11px] font-extrabold text-[#3D342E] mb-8 uppercase tracking-widest">Program Initiation</h2>
        
        <div className="mb-8">
          <div className="flex justify-between text-[10px] font-bold text-[#3D342E] mb-2 uppercase">
            <span>Progress</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#B3A392] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#2D5A4C] transition-all duration-500 ease-in-out rounded-full" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="relative flex-1">
          {/* Connecting line */}
          <div className="absolute left-[28px] top-8 bottom-8 w-px bg-[#B3A392] z-0 hidden md:block"></div>
          
          <div className="space-y-4 relative z-10">
            {STEPS.map((s) => {
              const isActive = step === s.id;
              const isPast = step > s.id;
              return (
                <div key={s.id} className={`flex items-center p-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-[#E6F0EC] shadow-sm' : 'bg-transparent'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mr-4 border-2 ${isActive ? 'bg-[#2D5A4C] border-[#2D5A4C] text-white' : isPast ? 'bg-[#2D5A4C] border-[#2D5A4C] text-white' : 'bg-transparent border-[#8B7E74] text-[#8B7E74]'}`}>
                    {isPast ? <Check className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-[#2D5A4C]' : 'text-[#6E6259]'}`}>Step {s.id}</p>
                    <p className={`text-sm font-bold ${isActive ? 'text-[#2D5A4C]' : 'text-[#4A3B32]'}`}>{s.title}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT CONTENT AREA (Light Beige) */}
      <div className="w-full bg-[#FAF8F5] flex flex-col relative flex-1">
        
        <div className="p-8 md:p-10 flex-1 flex flex-col">
          <div className="mb-10">
            <p className="text-[10px] font-bold text-[#2D5A4C] uppercase tracking-wider mb-1">Step {step} of {totalSteps}</p>
            <h2 className="text-3xl font-extrabold text-[#3D342E]">{STEPS[step-1].title}</h2>
          </div>

          <div className="flex-1">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                  {TARGET_ROLES.map((role) => (
                    <div key={role.id}>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">{role.label}</label>
                      <div className="space-y-4">
                        {stakeholders[role.id].map((person, index) => (
                          <div key={index} className="flex gap-6">
                            <input
                              type="text"
                              placeholder="Full Name"
                              value={person.name}
                              onChange={(e) => handleStakeholderChange(role.id, index, "name", e.target.value)}
                              className="w-full h-11 px-5 rounded-full border border-[#DCD5CB] focus:ring-2 focus:ring-[#2D5A4C] focus:border-[#2D5A4C] focus:outline-none text-sm text-black bg-white placeholder:text-[#A89888] caret-black"
                            />
                            <input
                              type="email"
                              placeholder="Email Address"
                              value={person.email}
                              onChange={(e) => handleStakeholderChange(role.id, index, "email", e.target.value)}
                              className="w-full h-11 px-5 rounded-full border border-[#DCD5CB] focus:ring-2 focus:ring-[#2D5A4C] focus:border-[#2D5A4C] focus:outline-none text-sm text-black bg-white placeholder:text-[#A89888] caret-black"
                            />
                          </div>
                        ))}
                      </div>
                      <button onClick={() => addStakeholder(role.id)} className="mt-3 text-[11px] font-bold text-[#2D5A4C] uppercase tracking-wider hover:text-[#1e3b32]">
                        + Add Another {role.label.split(" ")[0]}
                      </button>
                    </div>
                  ))}
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                  <div>
                    <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Bulk Student Upload</label>
                    <p className="text-sm text-[#6E6259] mb-6">Upload an Excel/CSV file containing student names and emails. Or download the template.</p>
                    
                    {!uploadedStudents.length && !isUploading && (
                      <div className="relative h-40 border-2 border-dashed border-[#C8B8A6] rounded-3xl flex flex-col items-center justify-center bg-white hover:bg-[#F9F6F0] transition-colors cursor-pointer">
                        <input type="file" accept=".xlsx,.csv" onChange={handleMockUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <Upload className="w-8 h-8 text-[#8B7E74] mb-3" />
                        <span className="text-sm text-[#3D342E] font-bold">Click or drag file here</span>
                      </div>
                    )}
                    
                    {isUploading && (
                      <div className="h-40 border-2 border-[#C8B8A6] rounded-3xl flex flex-col items-center justify-center bg-white">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2D5A4C] mb-3"></div>
                        <span className="text-sm text-[#3D342E] font-bold">Uploading...</span>
                      </div>
                    )}

                    {uploadedStudents.length > 0 && !isUploading && (
                      <div className="bg-white rounded-3xl p-6 border border-[#E8DFD1]">
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-bold text-sm text-[#2D5A4C] flex items-center"><CheckCircle className="w-5 h-5 mr-2" /> {uploadedStudents.length} Students Parsed</span>
                          <button onClick={() => setUploadedStudents([])} className="text-[11px] font-bold text-[#B85C38] uppercase">Re-upload</button>
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                          {uploadedStudents.map((s, i) => (
                            <div key={i} className="flex justify-between text-sm py-2 border-b border-[#F4EFE6] text-[#3D342E]">
                              <span className="font-semibold text-stone-900">{s.name}</span>
                              <span className="text-[#8B7E74]">{s.email}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Formation Start Date</label>
                      <input type="date" value={teamFormation.startDate} onChange={(e) => setTeamFormation({...teamFormation, startDate: e.target.value})} className="w-full h-11 px-5 rounded-full border border-[#E8DFD1] focus:ring-2 focus:ring-[#2D5A4C] focus:outline-none text-sm text-stone-900 bg-white caret-stone-900" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Formation End Date</label>
                      <input type="date" value={teamFormation.endDate} onChange={(e) => setTeamFormation({...teamFormation, endDate: e.target.value})} className="w-full h-11 px-5 rounded-full border border-[#E8DFD1] focus:ring-2 focus:ring-[#2D5A4C] focus:outline-none text-sm text-stone-900 bg-white caret-stone-900" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Min Members</label>
                      <input type="number" value={teamFormation.minSize} onChange={(e) => setTeamFormation({...teamFormation, minSize: e.target.value})} className="w-full h-11 px-5 rounded-full border border-[#E8DFD1] focus:ring-2 focus:ring-[#2D5A4C] focus:outline-none text-sm text-stone-900 bg-white caret-stone-900 text-center font-bold" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Max Members</label>
                      <input type="number" value={teamFormation.maxSize} onChange={(e) => setTeamFormation({...teamFormation, maxSize: e.target.value})} className="w-full h-11 px-5 rounded-full border border-[#E8DFD1] focus:ring-2 focus:ring-[#2D5A4C] focus:outline-none text-sm text-stone-900 bg-white caret-stone-900 text-center font-bold" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Max Mentors/Team</label>
                      <input type="number" value={teamFormation.maxMentors} onChange={(e) => setTeamFormation({...teamFormation, maxMentors: e.target.value})} className="w-full h-11 px-5 rounded-full border border-[#E8DFD1] focus:ring-2 focus:ring-[#2D5A4C] focus:outline-none text-sm text-stone-900 bg-white caret-stone-900 text-center font-bold" />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Selection Start</label>
                      <input type="date" value={problemStatements.startDate} onChange={(e) => setProblemStatements({...problemStatements, startDate: e.target.value})} className="w-full h-11 px-5 rounded-full border border-[#E8DFD1] focus:ring-2 focus:ring-[#2D5A4C] focus:outline-none text-sm text-stone-900 bg-white caret-stone-900" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-3">Selection End</label>
                      <input type="date" value={problemStatements.endDate} onChange={(e) => setProblemStatements({...problemStatements, endDate: e.target.value})} className="w-full h-11 px-5 rounded-full border border-[#E8DFD1] focus:ring-2 focus:ring-[#2D5A4C] focus:outline-none text-sm text-stone-900 bg-white caret-stone-900" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#6E6259] uppercase tracking-wider mb-4">Allowed Categories</label>
                    <div className="space-y-3">
                      {[
                        { id: 'allowProgramBased', label: 'Program Based (Custom upload)', val: problemStatements.allowProgramBased },
                        { id: 'allowSthitihCurated', label: 'Sthitih Curated (Global repository)', val: problemStatements.allowSthitihCurated },
                        { id: 'allowStudentInnovation', label: 'Student Innovation (Self-proposed)', val: problemStatements.allowStudentInnovation }
                      ].map((cat) => (
                        <label key={cat.id} className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm cursor-pointer border border-[#E8DFD1]">
                          <span className="text-sm font-bold text-[#3D342E]">{cat.label}</span>
                          <input type="checkbox" checked={cat.val} onChange={(e) => setProblemStatements({...problemStatements, [cat.id]: e.target.checked})} className="w-5 h-5 text-[#2D5A4C] rounded border-[#C8B8A6] focus:ring-[#2D5A4C]" />
                        </label>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 5 && (
                <motion.div key="step5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#E8DFD1]">
                    <h3 className="font-bold text-[#2D5A4C] mb-6 uppercase tracking-wider text-[11px]">Initiation Summary</h3>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-[11px] font-bold text-[#8B7E74] uppercase mb-2">Total Students</p>
                        <p className="font-bold text-stone-900 text-xl">{uploadedStudents.length}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#8B7E74] uppercase mb-2">Key Stakeholders</p>
                        <p className="font-bold text-stone-900 text-xl">Configured</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#8B7E74] uppercase mb-2">Team Size</p>
                        <p className="font-bold text-stone-900 text-base">{teamFormation.minSize} - {teamFormation.maxSize} members</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#8B7E74] uppercase mb-2">Categories</p>
                        <p className="font-bold text-stone-900 text-sm">
                          {[
                            problemStatements.allowProgramBased && "Program",
                            problemStatements.allowSthitihCurated && "Curated",
                            problemStatements.allowStudentInnovation && "Innovation"
                          ].filter(Boolean).join(", ") || "None"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-[#6E6259] text-sm font-semibold mt-4">Review the settings. Clicking Initiate will dispatch all invitations immediately.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Form Footer Controls */}
        <div className="p-6 bg-[#FAF8F5] border-t border-[#DCD5CB] flex justify-end items-center space-x-4 mt-auto">
          {step > 1 && (
            <button onClick={() => setStep(step - 1)} className="px-6 py-3 rounded-full text-xs font-bold text-[#6E6259] hover:bg-[#E8DFD1] transition-colors">
              Back
            </button>
          )}
          
          <button className="px-6 py-3 rounded-full text-xs font-bold text-[#B85C38] bg-white border border-[#E8DFD1] hover:bg-[#F4EFE6] transition-colors shadow-sm">
            Cancel & Discard
          </button>

          {step < totalSteps ? (
            <button onClick={() => setStep(step + 1)} className="px-8 py-3 rounded-full text-xs font-bold text-white bg-[#2D5A4C] hover:bg-[#1e3b32] shadow-sm transition-colors flex items-center">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          ) : (
            <button onClick={handleInitiate} disabled={isUploading} className="px-8 py-3 rounded-full text-xs font-bold text-white bg-[#2D5A4C] hover:bg-[#1e3b32] shadow-sm transition-colors flex items-center disabled:opacity-70">
              {isUploading ? "Initiating..." : "Initiate Program"} <CheckCircle className="w-4 h-4 ml-2" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
