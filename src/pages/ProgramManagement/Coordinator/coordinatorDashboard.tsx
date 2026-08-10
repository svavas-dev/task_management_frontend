import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Users, BookOpen, UsersRound, Calendar, CheckCircle2, AlertCircle, Shield, Clock, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import StakeholderWizard from "./StakeholderWizard";
import FacultyDetails from "./FacultyDetails";
import StudentDetails from "./StudentDetails";
import TeamsDetails from "./TeamsDetails";
import ProblemDetails from "./ProblemDetails";
import CoordinatorSidebar from "./CoordinatorSidebar";
import ProgramSetupView from "./ProgramSetupView";
import StakeholderManagementView from "./StakeholderManagementView";
import MilestonesAndRubricsView from "./MilestonesAndRubricsView";
import EvaluationsView from "./Evaluations/EvaluationsView";
import ReportsAndEvidenceView from "./ReportsEvidence/ReportsAndEvidenceView";

import DocumentCenter from "./Documents/documentCenter";

const CoordinatorDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [isPopulatedMode, setIsPopulatedMode] = useState(() => {
    const saved = localStorage.getItem("coordinator_populated_mode");
    return saved === "true";
  });

  const [isProgramInitiated, setIsProgramInitiated] = useState(() => {
    const savedProgram = localStorage.getItem("coordinator_program_initiated");
    const savedPopulated = localStorage.getItem("coordinator_populated_mode");
    return savedProgram === "true" || savedPopulated === "true" || !!searchParams.get("view");
  });

  const activeView =
    searchParams.get("view") ||
    localStorage.getItem("coordinator_active_view") ||
    "overview";

  const setActiveView = (view: string) => {
    localStorage.setItem("coordinator_active_view", view);
    setIsProgramInitiated(true);
    localStorage.setItem("coordinator_program_initiated", "true");
    setSearchParams({ view });
  };

  const handleWizardSuccess = () => {
    setIsProgramInitiated(true);
    localStorage.setItem("coordinator_program_initiated", "true");
  };

  const handleToggleDemoMode = () => {
    const newValue = !isPopulatedMode;
    setIsPopulatedMode(newValue);
    setIsProgramInitiated(newValue);
    localStorage.setItem("coordinator_populated_mode", String(newValue));
    localStorage.setItem("coordinator_program_initiated", String(newValue));
  };

  return (
    <div className="w-full h-screen overflow-hidden bg-transparent font-sans text-[#3D342E]">
      {/* Hidden Demo Toggle */}
      <div
        className="fixed bottom-4 right-4 z-50 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-xl flex items-center text-xs font-semibold cursor-pointer hover:bg-black transition-colors"
        onClick={handleToggleDemoMode}
      >
        {isPopulatedMode ? "Disable Demo Data" : "Enable Populated Mode"}
      </div>

      {!isProgramInitiated ? (
        <div className="w-full h-full bg-transparent p-4 flex items-start justify-center overflow-y-auto">
          <StakeholderWizard onSuccess={handleWizardSuccess} />
        </div>
      ) : (
        <div className="flex w-full h-full overflow-hidden">
          <CoordinatorSidebar activeView={activeView} setActiveView={setActiveView} />
          <div className="flex-1 p-4 md:p-6 transition-all duration-500 overflow-y-auto bg-[#F4F1EA]">
            <AnimatePresence mode="wait">
              {activeView === "faculty" && (
                <motion.div key="faculty" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <FacultyDetails onBack={() => setActiveView("overview")} />
                </motion.div>
              )}
              {activeView === "students" && (
                <motion.div key="students" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <StudentDetails onBack={() => setActiveView("overview")} />
                </motion.div>
              )}
              {activeView === "teams" && (
                <motion.div key="teams" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <TeamsDetails onBack={() => setActiveView("overview")} />
                </motion.div>
              )}
              {activeView === "problems" && (
                <motion.div key="problems" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <ProblemDetails onBack={() => setActiveView("overview")} />
                </motion.div>
              )}

              {activeView === "program_setup" && (
                <motion.div key="program_setup" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full h-full">
                  <ProgramSetupView />
                </motion.div>
              )}
              {activeView === "stakeholders" && (
                <motion.div key="stakeholders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full h-full">
                  <StakeholderManagementView />
                </motion.div>
              )}
              {activeView === "milestones" && (
                <motion.div key="milestones" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full h-full">
                  <MilestonesAndRubricsView />
                </motion.div>
              )}
              {activeView === "evaluations" && (
                <motion.div key="evaluations" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full h-full">
                  <EvaluationsView />
                </motion.div>
              )}
              {activeView === "reports" && (
                <motion.div key="reports" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full h-full">
                  <ReportsAndEvidenceView />
                </motion.div>
              )}
              {activeView === "documents" && (
                <motion.div key="documents" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="w-full h-full">
                  <DocumentCenter />
                </motion.div>
              )}

              {activeView === "overview" && (
                <motion.div key="overview" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="space-y-6">
                  {/* Top Row: Welcome & Metrics */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Welcome Card */}
                    <div className="lg:col-span-4 bg-[#FFFDF8] rounded-[24px] p-8 shadow-sm border border-[#E8DFD1] relative overflow-hidden flex flex-col justify-center">
                      <svg className="absolute -right-8 -bottom-10 w-48 h-48 text-[#C3B39C] opacity-30 pointer-events-none" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M165.7 151.4C140.2 110.8 126.9 69.1 140.5 28.5L144.3 17C144.3 17 99.4 46.1 94.6 112.5L165.7 151.4Z" fill="currentColor"/>
                        <path d="M85.3 118.9C71.5 86.8 69.6 52 82.2 19L84.2 9C84.2 9 44.4 39.5 48.6 98L85.3 118.9Z" fill="currentColor"/>
                        <path d="M22.9 144.5C23.1 110 33.7 75.8 57.6 47.9L64.8 39.5C64.8 39.5 15.6 74.3 0 134L22.9 144.5Z" fill="currentColor"/>
                        <path d="M190.2 101.4C179 66 182.2 27.5 200 0C200 0 148 20 140.6 86.5L190.2 101.4Z" fill="currentColor"/>
                      </svg>

                      <h2 className="text-3xl font-bold text-[#2A2B2A] mb-1 z-10 relative leading-tight">
                        Welcome back,<br/>Coordinator
                      </h2>
                      <div className="w-10 h-0.5 bg-[#688E75] mt-4 mb-6 z-10 relative"></div>
                      <p className="text-sm font-semibold text-[#8B7E74] z-10 relative">
                        Here's what's happening with your <br/>
                        <span className="text-[#C66344]">PBL Program</span> today.
                      </p>
                    </div>

                    {/* 4 Metric Cards */}
                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                      {/* Faculty */}
                      <div
                        className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8DFD1] flex flex-col justify-between cursor-pointer hover:shadow-md transition-all min-h-[165px]"
                        onClick={() => setActiveView("faculty")}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider leading-tight truncate">
                              Faculty & Mentors
                            </h3>
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-3xl font-black text-[#2A2B2A]">45</span>
                              <span className="text-[11px] font-semibold text-[#8B7E74]">enrolled</span>
                            </div>
                          </div>
                          <div className="w-10 h-10 rounded-2xl bg-[#688E75] flex items-center justify-center shrink-0 shadow-xs">
                            <Users className="w-5 h-5 text-white" />
                          </div>
                        </div>

                        <div className="space-y-2 mt-auto pt-2 border-t border-[#F5EFE6]">
                          <div className="flex justify-between items-center text-xs">
                            <span className="flex items-center font-bold text-[#6E6259]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#688E75] mr-1.5" /> Active
                            </span>
                            <span className="font-bold text-[#2A2B2A]">38</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="flex items-center font-bold text-[#6E6259]">
                              <AlertCircle className="w-3.5 h-3.5 text-[#C66344] mr-1.5" /> Pending
                            </span>
                            <span className="font-bold text-[#2A2B2A]">7</span>
                          </div>
                        </div>
                      </div>

                      {/* Students */}
                      <div
                        className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8DFD1] flex flex-col justify-between cursor-pointer hover:shadow-md transition-all min-h-[165px]"
                        onClick={() => setActiveView("students")}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider leading-tight truncate">
                              Student Pipeline
                            </h3>
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-3xl font-black text-[#2A2B2A]">240</span>
                              <span className="text-[11px] font-semibold text-[#8B7E74]">uploaded</span>
                            </div>
                          </div>
                          <div className="w-10 h-10 rounded-2xl bg-[#82B198] flex items-center justify-center shrink-0 shadow-xs">
                            <UsersRound className="w-5 h-5 text-white" />
                          </div>
                        </div>

                        <div className="space-y-2 mt-auto pt-2 border-t border-[#F5EFE6]">
                          <div className="flex justify-between items-center text-xs">
                            <span className="flex items-center font-bold text-[#6E6259]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#688E75] mr-1.5" /> Registered
                            </span>
                            <span className="font-bold text-[#2A2B2A]">195</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="flex items-center font-bold text-[#6E6259]">
                              <AlertCircle className="w-3.5 h-3.5 text-[#C66344] mr-1.5" /> Pending
                            </span>
                            <span className="font-bold text-[#2A2B2A]">45</span>
                          </div>
                        </div>
                      </div>

                      {/* Teams */}
                      <div
                        className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8DFD1] flex flex-col justify-between cursor-pointer hover:shadow-md transition-all min-h-[165px]"
                        onClick={() => setActiveView("teams")}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider leading-tight truncate">
                              Teams Formed
                            </h3>
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-3xl font-black text-[#2A2B2A]">12</span>
                              <span className="text-[11px] font-semibold text-[#8B7E74]">active teams</span>
                            </div>
                          </div>
                          <div className="w-10 h-10 rounded-2xl bg-[#C66344] flex items-center justify-center shrink-0 shadow-xs">
                            <UsersRound className="w-5 h-5 text-white" />
                          </div>
                        </div>

                        <div className="space-y-2 mt-auto pt-2 border-t border-[#F5EFE6]">
                          <div className="w-full bg-[#F0EBE1] rounded-full h-1.5">
                            <div className="bg-[#C66344] h-1.5 rounded-full" style={{ width: "25%" }}></div>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-bold">
                            <span className="text-[#6E6259]">Formation Progress</span>
                            <span className="text-[#2A2B2A]">25%</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-bold">
                            <span className="text-[#6E6259]">Unassigned Students</span>
                            <span className="text-[#C66344]">180</span>
                          </div>
                        </div>
                      </div>

                      {/* Problems */}
                      <div
                        className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8DFD1] flex flex-col justify-between cursor-pointer hover:shadow-md transition-all min-h-[165px]"
                        onClick={() => setActiveView("problems")}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider leading-tight truncate">
                              Problem Repo
                            </h3>
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-3xl font-black text-[#2A2B2A]">12</span>
                              <span className="text-[11px] font-semibold text-[#8B7E74]">statements</span>
                            </div>
                          </div>
                          <div className="w-10 h-10 rounded-2xl bg-[#E4D5BE] flex items-center justify-center shrink-0 shadow-xs">
                            <BookOpen className="w-5 h-5 text-[#3D342E]" />
                          </div>
                        </div>

                        <div className="space-y-1.5 mt-auto pt-2 border-t border-[#F5EFE6]">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-[#6E6259]">Program Based</span>
                            <span className="font-bold text-[#2A2B2A]">4</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-[#6E6259]">Sthitih Curated</span>
                            <span className="font-bold text-[#2A2B2A]">3</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-[#6E6259]">Student Innov.</span>
                            <span className="font-bold text-[#2A2B2A]">5</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                {/* Middle Row: Insights */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  
                  {/* Program at a Glance */}
                  <div className="bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-6 flex flex-col">
                    <h3 className="text-sm font-black text-[#2A2B2A] mb-8 flex items-center">
                      <span className="text-[#C3B39C] mr-2 text-lg leading-none">❦</span> Program at a Glance
                    </h3>
                    
                    <div className="flex justify-between mb-8 px-2">
                      <div className="flex flex-col items-center">
                        <div className="relative w-14 h-14 mb-3">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-[#F0EBE1]" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path className="text-[#435C4A]" strokeWidth="3" strokeDasharray="84, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Users className="w-4 h-4 text-[#435C4A]" />
                          </div>
                        </div>
                        <span className="font-black text-sm text-[#2A2B2A]">84%</span>
                        <span className="text-[9px] text-center font-bold text-[#8B7E74] leading-tight mt-1">Mentor<br/>Engagement</span>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="relative w-14 h-14 mb-3">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-[#F0EBE1]" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path className="text-[#688E75]" strokeWidth="3" strokeDasharray="68, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <UsersRound className="w-4 h-4 text-[#688E75]" />
                          </div>
                        </div>
                        <span className="font-black text-sm text-[#2A2B2A]">68%</span>
                        <span className="text-[9px] text-center font-bold text-[#8B7E74] leading-tight mt-1">Student<br/>Participation</span>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="relative w-14 h-14 mb-3">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-[#F0EBE1]" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path className="text-[#C66344]" strokeWidth="3" strokeDasharray="25, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <UsersRound className="w-4 h-4 text-[#C66344]" />
                          </div>
                        </div>
                        <span className="font-black text-sm text-[#2A2B2A]">25%</span>
                        <span className="text-[9px] text-center font-bold text-[#8B7E74] leading-tight mt-1">Team<br/>Formation</span>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="relative w-14 h-14 mb-3">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-[#F0EBE1]" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path className="text-[#D4B57E]" strokeWidth="3" strokeDasharray="60, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen className="w-4 h-4 text-[#D4B57E]" />
                          </div>
                        </div>
                        <span className="font-black text-sm text-[#2A2B2A]">60%</span>
                        <span className="text-[9px] text-center font-bold text-[#8B7E74] leading-tight mt-1">Problem<br/>Utilization</span>
                      </div>
                    </div>

                    <div className="mt-auto bg-[#FFFDF8] rounded-xl p-5 border border-[#F0EBE1]">
                      <p className="text-sm font-bold text-[#6E6259] italic mb-1">"Empowering ideas. Enabling impact."</p>
                      <p className="text-[11px] font-semibold text-[#8B7E74]">Track. Guide. Transform.</p>
                    </div>
                  </div>

                  {/* Teams Formation Overview */}
                  <div className="bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-6 flex flex-col relative overflow-hidden">
                    <h3 className="text-sm font-black text-[#2A2B2A] mb-4 flex items-center">
                      <span className="text-[#C3B39C] mr-2 text-lg leading-none">❦</span> Teams Formation Overview
                    </h3>
                    <div className="flex gap-4 mb-4">
                      <div className="flex items-center text-[10px] font-bold text-[#6E6259]">
                        <span className="w-2 h-2 rounded-full bg-[#435C4A] mr-1.5"></span> Active Teams
                      </div>
                      <div className="flex items-center text-[10px] font-bold text-[#6E6259]">
                        <span className="w-2 h-2 rounded-full bg-[#C66344] mr-1.5"></span> Formed Teams
                      </div>
                    </div>

                    <div className="flex-1 min-h-[140px] relative mb-4">
                      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                        {[20, 15, 10, 5, 0].map(val => (
                          <div key={val} className="w-full flex items-center">
                            <span className="text-[9px] text-[#A39A8D] w-4 mr-2 text-right">{val}</span>
                            <div className="flex-1 h-px bg-[#F4F1EA]"></div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="absolute bottom-[-16px] left-6 right-0 flex justify-between text-[9px] font-bold text-[#A39A8D]">
                        <span>May</span>
                        <span>Jun</span>
                        <span>Jul</span>
                        <span>Aug</span>
                        <span>Sep</span>
                        <span>Oct</span>
                      </div>

                      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 300 120" style={{ left: '24px', width: 'calc(100% - 24px)', bottom: '10px' }}>
                        <path d="M 0 110 C 20 100, 40 85, 60 80 C 80 75, 100 80, 120 60 C 140 40, 160 45, 180 50 C 200 55, 220 30, 240 25 C 260 20, 280 15, 300 0" fill="none" stroke="#435C4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M 0 115 C 20 115, 40 105, 60 100 C 80 95, 100 80, 120 75 C 140 70, 160 70, 180 60 C 200 50, 220 50, 240 40 C 260 35, 280 25, 300 15" fill="none" stroke="#C66344" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        
                        <circle cx="0" cy="110" r="3" fill="#435C4A"/>
                        <circle cx="60" cy="80" r="3" fill="#435C4A"/>
                        <circle cx="120" cy="60" r="3" fill="#435C4A"/>
                        <circle cx="180" cy="50" r="3" fill="#435C4A"/>
                        <circle cx="240" cy="25" r="3" fill="#435C4A"/>
                        <circle cx="300" cy="0" r="3" fill="#435C4A"/>

                        <circle cx="0" cy="115" r="3" fill="#C66344"/>
                        <circle cx="60" cy="100" r="3" fill="#C66344"/>
                        <circle cx="120" cy="75" r="3" fill="#C66344"/>
                        <circle cx="180" cy="60" r="3" fill="#C66344"/>
                        <circle cx="240" cy="40" r="3" fill="#C66344"/>
                        <circle cx="300" cy="15" r="3" fill="#C66344"/>
                      </svg>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-6 bg-[#FFFDF8] rounded-xl p-3 border border-[#F0EBE1] text-center">
                      <div>
                        <div className="text-[9px] font-bold text-[#8B7E74] leading-tight mb-1">Total Teams<br/>Formed</div>
                        <div className="text-xl font-black text-[#435C4A]">18</div>
                      </div>
                      <div className="border-x border-[#F0EBE1]">
                        <div className="text-[9px] font-bold text-[#8B7E74] leading-tight mb-1">Average<br/>Team Size</div>
                        <div className="text-xl font-black text-[#2A2B2A]">6.4</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-bold text-[#8B7E74] leading-tight mb-1">Teams In<br/>Progress</div>
                        <div className="text-xl font-black text-[#2A2B2A]">12</div>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Deadlines */}
                  <div className="bg-[#FFFDF8] rounded-[24px] shadow-sm border border-[#E8DFD1] p-6 flex flex-col relative overflow-hidden h-[340px]">
                    <div className="flex items-center justify-between mb-4 z-10 relative">
                      <h3 className="text-sm font-black text-[#2A2B2A] flex items-center">
                        <Calendar className="w-4 h-4 mr-1.5 text-[#688E75]" /> Upcoming Deadlines
                      </h3>
                      <button className="text-[10px] font-bold text-[#435C4A] hover:text-[#2A2B2A] flex items-center">
                        View Calendar <ArrowRight className="w-3 h-3 ml-0.5" />
                      </button>
                    </div>

                    <div className="space-y-3 flex-1 z-10 relative">
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 h-14 bg-white rounded-xl border border-[#E8DFD1] flex flex-col items-center justify-center shadow-sm">
                          <span className="text-[9px] font-bold text-[#435C4A] uppercase">Oct</span>
                          <span className="text-lg font-black text-[#2A2B2A] leading-none mt-0.5">15</span>
                        </div>
                        <div className="pt-1">
                          <h4 className="text-[13px] font-bold text-[#2A2B2A] leading-tight">Team Formation Deadline</h4>
                          <p className="text-[10px] text-[#6E6259] mt-0.5 font-medium leading-tight">All students must have joined or formed a team by this date.</p>
                          <p className="text-[9px] font-bold text-[#435C4A] mt-1.5 flex items-center">
                            <Clock className="w-3 h-3 mr-1" /> 3 days remaining
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-4 mt-6">
                        <div className="flex-shrink-0 w-12 h-14 bg-white rounded-xl border border-[#E8DFD1] flex flex-col items-center justify-center shadow-sm">
                          <span className="text-[9px] font-bold text-[#C66344] uppercase">Oct</span>
                          <span className="text-lg font-black text-[#2A2B2A] leading-none mt-0.5">20</span>
                        </div>
                        <div className="pt-1">
                          <h4 className="text-[13px] font-bold text-[#2A2B2A] leading-tight">Faculty Sync-up Meeting</h4>
                          <p className="text-[10px] text-[#6E6259] mt-0.5 font-medium leading-tight">Review initial problem statement drafts with Mentors.</p>
                          <p className="text-[9px] font-bold text-[#C66344] mt-1.5 flex items-center">
                            <Clock className="w-3 h-3 mr-1" /> 8 days remaining
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none opacity-90 overflow-hidden rounded-b-[24px]">
                      <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="w-full h-full">
                        <circle cx="340" cy="50" r="25" fill="#D47355" opacity="0.9" />
                        <path d="M 60 30 Q 65 25 70 30 Q 75 25 80 30" fill="none" stroke="#A39A8D" strokeWidth="1.5" />
                        <path d="M 90 40 Q 93 36 96 40 Q 99 36 102 40" fill="none" stroke="#A39A8D" strokeWidth="1.5" />
                        <path d="M -50 120 L -50 90 Q 50 60 150 90 T 350 70 T 450 100 L 450 120 Z" fill="#688E75" opacity="0.4" />
                        <path d="M -20 120 L -20 100 Q 80 80 180 110 T 380 90 T 420 110 L 420 120 Z" fill="#435C4A" opacity="0.6" />
                        <path d="M 0 120 L 0 110 Q 100 100 200 115 T 400 100 L 400 120 Z" fill="#2A2B2A" opacity="0.9" />
                      </svg>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* Placeholder for new views */}
            {![
              "faculty",
              "students",
              "teams",
              "problems",
              "overview",
              "program_setup",
              "stakeholders",
              "milestones",
              "evaluations",
            ].includes(activeView) && (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full h-full flex flex-col items-center justify-center bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-8 text-center"
              >
                <div className="w-16 h-16 bg-[#E3EFE8] rounded-full flex items-center justify-center mb-4">
                  <Shield className="w-8 h-8 text-[#688E75]" />
                </div>
                <h2 className="text-2xl font-bold text-[#2A2B2A] mb-2 capitalize">
                  {activeView.replace("_", " ")}
                </h2>
                <p className="text-[#6E6259] max-w-md">
                  This feature is currently under construction as part of the new PBL Management System scale-up.
                </p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
        </div>
      )}
    </div>
  );
};

export default CoordinatorDashboard;
