import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Copy, FilePlus, Users, BookOpen, GitMerge, Settings, Target, Plus, Trash2 } from 'lucide-react';

interface Cohort {
  id: string;
  programme: string;
  year: string;
  semester: string;
  sections: string[];
  studentCount: number;
  facultyCount: number;
}

interface Course {
  id: string;
  name: string;
  selected: boolean;
  cos: string[];
  pos: string[];
}

const MOCK_COURSES: Record<string, Course[]> = {
  'Semester 1': [
    { id: 'c1', name: 'Programming in C', selected: true, cos: ['CO1 (C)', 'CO2 (C)'], pos: ['PO1', 'PO2', 'PO3'] },
    { id: 'c2', name: 'Engineering Mathematics', selected: true, cos: ['CO1 (Math)', 'CO2 (Math)'], pos: ['PO1', 'PO2'] },
    { id: 'c3', name: 'Physics', selected: false, cos: ['CO1 (Phy)', 'CO2 (Phy)'], pos: ['PO1', 'PO4'] },
  ],
  'Semester 3': [
    { id: 'c4', name: 'Data Structures', selected: true, cos: ['CO1 (DSA)', 'CO2 (DSA)', 'CO3 (DSA)'], pos: ['PO2', 'PO3', 'PO4'] },
    { id: 'c5', name: 'Database Management', selected: true, cos: ['CO1 (DB)', 'CO2 (DB)'], pos: ['PO3', 'PO5', 'PO12'] },
  ],
  'Semester 5': [
    { id: 'c6', name: 'Artificial Intelligence', selected: true, cos: ['CO1 (AI)', 'CO2 (AI)'], pos: ['PO1', 'PO2', 'PO3', 'PO4', 'PO7', 'PO11'] },
    { id: 'c7', name: 'Computer Networks', selected: true, cos: ['CO1 (CN)', 'CO2 (CN)'], pos: ['PO1', 'PO2'] },
    { id: 'c8', name: 'Operating Systems', selected: true, cos: ['CO1 (OS)'], pos: ['PO1', 'PO3'] },
  ]
};

const ProgramSetupView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'details' | 'cohorts' | 'mapping' | 'workflow' | 'config'>('details');

  // Basic Details State
  const [template, setTemplate] = useState('blank');

  // Cohort State
  const [cohorts, setCohorts] = useState<Cohort[]>([
    { id: '1', programme: 'B.Tech CSE', year: '2026-2027', semester: 'Semester 5', sections: ['Section A', 'Section B'], studentCount: 140, facultyCount: 8 }
  ]);
  const [newProgramme, setNewProgramme] = useState('B.Tech CSE');
  const [newYear, setNewYear] = useState('2026-2027');
  const [newSemester, setNewSemester] = useState('Semester 3');
  const [newSections, setNewSections] = useState<string[]>(['Section A']);

  const handleAddCohort = (e: React.MouseEvent) => {
    e.preventDefault();
    if (newSections.length === 0) return;
    const id = Date.now().toString();
    setCohorts([...cohorts, {
      id,
      programme: newProgramme,
      year: newYear,
      semester: newSemester,
      sections: [...newSections],
      studentCount: newSections.length * 70, // Mock calculation
      facultyCount: newSections.length * 4   // Mock calculation
    }]);
    setNewSections([]); // Clear checkboxes visually so they know it worked!
  };

  const removeCohort = (id: string) => {
    setCohorts(cohorts.filter(c => c.id !== id));
    if (selectedCohortId === id) setSelectedCohortId('');
  };

  // Academic Mapping State
  const [selectedCohortId, setSelectedCohortId] = useState<string>(cohorts[0]?.id || '');
  const [courseMap, setCourseMap] = useState<Record<string, Course[]>>({
    '1': [...MOCK_COURSES['Semester 5']]
  });

  const handleSelectCohortForMapping = (id: string) => {
    setSelectedCohortId(id);
    const cohort = cohorts.find(c => c.id === id);
    if (cohort && !courseMap[id]) {
      // Initialize with mock courses for this semester
      setCourseMap({ ...courseMap, [id]: MOCK_COURSES[cohort.semester] || MOCK_COURSES['Semester 1'] });
    }
  };

  const toggleCourse = (cohortId: string, courseId: string) => {
    setCourseMap(prev => ({
      ...prev,
      [cohortId]: prev[cohortId].map(c => c.id === courseId ? { ...c, selected: !c.selected } : c)
    }));
  };

  const activeCourses = courseMap[selectedCohortId]?.filter(c => c.selected) || [];
  const derivedCOs = Array.from(new Set(activeCourses.flatMap(c => c.cos)));
  const derivedPOs = Array.from(new Set(activeCourses.flatMap(c => c.pos))).sort();

  // Workflow State
  const [workflowStages, setWorkflowStages] = useState([
    { id: 's1', title: 'Registration & Onboarding', start: '2026-06-01', end: '2026-06-10', enabled: true },
    { id: 's2', title: 'Team Formation', start: '2026-06-11', end: '2026-06-15', enabled: true },
    { id: 's3', title: 'Problem Selection', start: '2026-06-16', end: '2026-06-30', enabled: true },
    { id: 's4', title: 'Mentor Assignment', start: '2026-07-01', end: '2026-07-05', enabled: false },
    { id: 's5', title: 'Development & Milestones', start: '2026-07-10', end: '2026-10-15', enabled: true },
    { id: 's6', title: 'Final Evaluations', start: '2026-10-20', end: '2026-11-05', enabled: true },
    { id: 's7', title: 'Activity Closure', start: '2026-11-10', end: '2026-11-15', enabled: true },
  ]);

  const toggleStage = (id: string) => {
    setWorkflowStages(workflowStages.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const updateStageDate = (id: string, field: 'start' | 'end', val: string) => {
    setWorkflowStages(workflowStages.map(s => s.id === id ? { ...s, [field]: val } : s));
  };

  const addCustomStage = () => {
    setWorkflowStages([...workflowStages, {
      id: Date.now().toString(),
      title: 'New Custom Stage',
      start: '2026-11-16',
      end: '2026-11-20',
      enabled: true
    }]);
  };

  const updateStageTitle = (id: string, val: string) => {
    setWorkflowStages(workflowStages.map(s => s.id === id ? { ...s, title: val } : s));
  };

  return (
    <div className="w-full h-full p-6 flex flex-col space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
        <div>
          <h2 className="text-2xl font-bold text-[#2A2B2A]">PBL Activity Setup</h2>
          <p className="text-[#6E6259] text-sm mt-1">Orchestrate the activity structure, cohorts, and operational rules.</p>
        </div>
        <button className="bg-[#688E75] hover:bg-[#435C4A] text-white px-6 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-2">
          <Save className="w-4 h-4" />
          Save Activity
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex gap-6 min-h-0">
        
        {/* Left Nav */}
        <div className="w-64 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4 overflow-y-auto custom-scrollbar">
          <h3 className="text-[10px] font-black text-[#A39A8D] uppercase tracking-wider mb-4 px-2">Setup Wizard</h3>
          <div className="space-y-1">
            {[
              { id: 'details', label: 'Basic Details', icon: FilePlus },
              { id: 'cohorts', label: 'Participant Cohorts', icon: Users },
              { id: 'mapping', label: 'Academic Mapping', icon: BookOpen },
              { id: 'workflow', label: 'Workflow & Timeline', icon: GitMerge },
              { id: 'config', label: 'PBL Configuration', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab(tab.id as any);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#E3EFE8] text-[#435C4A]'
                    : 'text-[#6E6259] hover:bg-[#F4F1EA] hover:text-[#2A2B2A]'
                }`}
              >
                <tab.icon className="w-4 h-4 shrink-0" />
                <span className="text-left">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Pane (Content) */}
        <div className="flex-1 bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] flex flex-col overflow-hidden">
          <div className="flex-1 p-8 overflow-y-auto bg-[#F4F1EA]/30">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl"
              >
                
                {/* 1. Basic Details */}
                {activeTab === 'details' && (
                  <div className="space-y-8">
                    <div className="bg-white p-6 rounded-xl border border-[#E8DFD1]">
                      <h3 className="text-lg font-bold text-[#2A2B2A] mb-4">Start from Template</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          { id: 'blank', name: 'Blank Activity', icon: FilePlus },
                          { id: 'copy', name: 'Copy Previous Year', icon: Copy },
                          { id: 'capstone', name: 'Capstone Template', icon: Target },
                          { id: 'industry', name: 'Industry PBL', icon: Users },
                        ].map(t => (
                          <label key={t.id} className="cursor-pointer">
                            <input type="radio" name="template" className="peer sr-only" checked={template === t.id} onChange={() => setTemplate(t.id)} />
                            <div className="p-4 border-2 border-[#E8DFD1] rounded-xl peer-checked:border-[#688E75] peer-checked:bg-[#E3EFE8] transition-all flex flex-col items-center text-center gap-2">
                              <t.icon className="w-6 h-6 text-[#8B7E74] peer-checked:text-[#435C4A]" />
                              <span className="font-bold text-[#2A2B2A] text-sm">{t.name}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                        <FormGroup label="PBL Activity Name">
                          <input type="text" className="form-input bg-white" placeholder="e.g. Department Mini Project 2026" />
                        </FormGroup>
                        <FormGroup label="Academic Year">
                          <input type="text" className="form-input bg-white" placeholder="e.g. 2026-2027" />
                        </FormGroup>
                        <FormGroup label="Department">
                          <select className="form-select bg-white">
                            <option>Computer Science & Engineering</option>
                            <option>Electronics & Communication</option>
                          </select>
                        </FormGroup>
                        <FormGroup label="Activity Type">
                          <select className="form-select bg-white">
                            <option>Curriculum PBL</option>
                            <option>Mini Project</option>
                            <option>Capstone</option>
                            <option>Innovation Challenge</option>
                            <option>Industry Project</option>
                          </select>
                        </FormGroup>
                      </div>
                      <FormGroup label="Description">
                        <textarea className="form-textarea bg-white h-24" placeholder="Brief overview of the activity goals..." />
                      </FormGroup>
                    </div>
                  </div>
                )}

                {/* 2. Participant Cohorts */}
                {activeTab === 'cohorts' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-[#2A2B2A] mb-2">Define Participant Cohorts</h3>
                    <p className="text-[#6E6259] text-sm mb-6">Select the specific programmes, semesters, and sections that will participate in this PBL activity.</p>
                    
                    <div className="bg-white p-6 rounded-xl border border-[#E8DFD1] space-y-6">
                      
                      <div className="grid grid-cols-3 gap-6 border-b border-[#E8DFD1] pb-6">
                        <div>
                          <FormGroup label="Programme">
                            <select className="form-select bg-white" value={newProgramme} onChange={e => setNewProgramme(e.target.value)}>
                              <option>B.Tech CSE</option>
                              <option>B.Tech AI</option>
                              <option>MCA</option>
                            </select>
                          </FormGroup>
                        </div>
                        <div>
                          <FormGroup label="Academic Year">
                            <select className="form-select bg-white" value={newYear} onChange={e => setNewYear(e.target.value)}>
                              <option>2026-2027</option>
                              <option>2027-2028</option>
                            </select>
                          </FormGroup>
                        </div>
                        <div>
                          <FormGroup label="Semester">
                            <select className="form-select bg-white" value={newSemester} onChange={e => setNewSemester(e.target.value)}>
                              <option>Semester 1</option>
                              <option>Semester 3</option>
                              <option>Semester 5</option>
                              <option>Semester 7</option>
                            </select>
                          </FormGroup>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider mb-3">Select Sections / Batches</h4>
                        <div className="flex gap-4">
                          {['Section A', 'Section B', 'Section C', 'Section D'].map(sec => (
                            <label key={sec} className="flex items-center gap-2 cursor-pointer p-2 border border-[#E8DFD1] rounded-lg hover:bg-[#F4F1EA]">
                              <input 
                                type="checkbox" 
                                className="form-checkbox text-[#C66344] rounded" 
                                checked={newSections.includes(sec)}
                                onChange={(e) => {
                                  if (e.target.checked) setNewSections([...newSections, sec]);
                                  else setNewSections(newSections.filter(s => s !== sec));
                                }}
                              />
                              <span className="text-sm font-semibold text-[#2A2B2A]">{sec}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      
                      <button type="button" onClick={handleAddCohort} className="bg-[#E3EFE8] text-[#435C4A] hover:bg-[#688E75] hover:text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors">
                        Add Cohort
                      </button>
                    </div>

                    {/* Active Cohorts Summary */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-[#2A2B2A]">Active Cohorts Summary ({cohorts.length})</h4>
                      
                      {cohorts.map(cohort => (
                        <div key={cohort.id} className="bg-white border border-[#E8DFD1] rounded-xl flex items-center justify-between p-4 group">
                          <div>
                            <h5 className="font-bold text-[#2A2B2A]">{cohort.programme} • {cohort.semester}</h5>
                            <p className="text-xs text-[#8B7E74] font-semibold mt-0.5">{cohort.sections.join(', ')}</p>
                          </div>
                          <div className="flex gap-6 items-center text-center">
                            <div>
                              <div className="text-lg font-black text-[#688E75]">{cohort.studentCount}</div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8B7E74]">Students</div>
                            </div>
                            <div>
                              <div className="text-lg font-black text-[#688E75]">{cohort.facultyCount}</div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8B7E74]">Faculty</div>
                            </div>
                            <button type="button" onClick={(e) => { e.preventDefault(); removeCohort(cohort.id); }} className="ml-4 p-2 text-[#C66344] opacity-0 group-hover:opacity-100 transition-opacity bg-[#FFF5F2] rounded-lg hover:bg-[#FFEAE4]">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      
                      {cohorts.length === 0 && (
                        <div className="text-center p-6 bg-white border border-[#E8DFD1] border-dashed rounded-xl text-[#8B7E74] text-sm font-bold">
                          No cohorts defined yet.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 3. Academic Mapping */}
                {activeTab === 'mapping' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-[#2A2B2A] mb-2">Academic Mapping Engine</h3>
                    <p className="text-[#6E6259] text-sm mb-6">Select applicable courses for each cohort to automatically derive Course Outcomes (CO) and Programme Outcomes (PO) coverage.</p>
                    
                    <div className="flex gap-6 h-[500px]">
                      {/* Cohort List */}
                      <div className="w-1/3 bg-white border border-[#E8DFD1] rounded-xl overflow-hidden flex flex-col">
                        <div className="bg-[#F4F1EA] p-3 border-b border-[#E8DFD1] font-bold text-sm text-[#2A2B2A]">Select Cohort</div>
                        <div className="p-2 space-y-1 overflow-y-auto">
                          {cohorts.map(cohort => (
                            <button 
                              key={cohort.id} 
                              type="button"
                              onClick={(e) => { e.preventDefault(); handleSelectCohortForMapping(cohort.id); }}
                              className={`w-full text-left p-3 border rounded-lg transition-colors ${
                                selectedCohortId === cohort.id 
                                  ? 'bg-[#E3EFE8] border-[#688E75] text-[#435C4A]' 
                                  : 'bg-white border-transparent text-[#6E6259] hover:bg-[#F9F8F6]'
                              }`}
                            >
                              <span className="text-sm font-bold block">{cohort.programme} • {cohort.semester}</span>
                              <span className="text-xs mt-1 block opacity-70">{cohort.sections.join(', ')}</span>
                            </button>
                          ))}
                          {cohorts.length === 0 && (
                            <div className="p-3 text-xs text-center text-[#8B7E74]">Define cohorts first.</div>
                          )}
                        </div>
                      </div>

                      {/* Course Selection & Outcomes */}
                      <div className="w-2/3 bg-white border border-[#E8DFD1] rounded-xl p-6 overflow-y-auto space-y-6 flex flex-col">
                        {selectedCohortId ? (
                          <>
                            <div>
                              <h4 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider mb-3">Applicable Courses for this Cohort</h4>
                              <div className="grid grid-cols-2 gap-3">
                                {courseMap[selectedCohortId]?.map(course => (
                                  <label key={course.id} className={`flex items-center gap-2 cursor-pointer p-3 border rounded-lg transition-colors ${course.selected ? 'bg-[#F4F1EA] border-[#D4B57E]' : 'border-[#E8DFD1] hover:bg-[#F9F8F6]'}`}>
                                    <input 
                                      type="checkbox" 
                                      className="form-checkbox text-[#688E75] rounded" 
                                      checked={course.selected}
                                      onChange={() => toggleCourse(selectedCohortId, course.id)} 
                                    />
                                    <span className="text-sm font-semibold text-[#2A2B2A]">{course.name}</span>
                                  </label>
                                ))}
                              </div>
                            </div>

                            {/* Read-Only Aggregator View */}
                            <div className="p-5 bg-[#F9F8F6] rounded-xl border border-[#E8DFD1] flex-1">
                              <h4 className="text-sm font-bold text-[#2A2B2A] mb-4 flex items-center gap-2">
                                <Target className="w-4 h-4 text-[#688E75]" /> Auto-Derived Outcomes
                              </h4>
                              
                              <div className="space-y-6">
                                <div>
                                  <span className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider mb-2 block">Aggregated COs ({derivedCOs.length} Total)</span>
                                  <div className="flex flex-wrap gap-2">
                                    {derivedCOs.map(co => (
                                      <span key={co} className="px-2.5 py-1.5 bg-white border border-[#E8DFD1] text-[#6E6259] text-[11px] font-bold rounded-lg shadow-sm">{co}</span>
                                    ))}
                                    {derivedCOs.length === 0 && <span className="text-xs text-[#8B7E74] italic">Select courses to derive COs</span>}
                                  </div>
                                </div>
                                
                                <div>
                                  <span className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider mb-2 block">PO Coverage (Mapped)</span>
                                  <div className="flex flex-wrap gap-2">
                                    {derivedPOs.map(po => (
                                      <span key={po} className="px-3 py-1.5 bg-[#688E75] text-white text-[11px] font-bold rounded-lg shadow-sm">{po}</span>
                                    ))}
                                    {derivedPOs.length === 0 && <span className="text-xs text-[#8B7E74] italic">Select courses to view PO coverage</span>}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center justify-center h-full text-[#8B7E74] font-bold text-sm">
                            Select a cohort to configure mapping
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Workflow */}
                {activeTab === 'workflow' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-[#2A2B2A]">Lifecycle Workflow & Timelines</h3>
                        <p className="text-[#6E6259] text-sm mt-1">Configure the operational stages and dates for this PBL activity.</p>
                      </div>
                      <button type="button" onClick={(e) => { e.preventDefault(); addCustomStage(); }} className="flex items-center gap-2 bg-[#E3EFE8] text-[#435C4A] hover:bg-[#688E75] hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                        <Plus className="w-4 h-4" /> Add Stage
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      {workflowStages.map((stage) => (
                        <div key={stage.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${stage.enabled ? 'bg-white border-[#E8DFD1] shadow-sm' : 'bg-[#F9F8F6] border-dashed border-[#E8DFD1]'}`}>
                          <input 
                            type="checkbox" 
                            className="form-checkbox text-[#688E75] rounded w-5 h-5 shrink-0 cursor-pointer" 
                            checked={stage.enabled} 
                            onChange={() => toggleStage(stage.id)} 
                          />
                          <div className="w-1/3">
                            <input 
                              type="text" 
                              className="font-bold text-[#2A2B2A] text-sm bg-transparent border-none outline-none w-full" 
                              value={stage.title} 
                              onChange={(e) => updateStageTitle(stage.id, e.target.value)} 
                              disabled={!stage.enabled}
                            />
                          </div>
                          <div className="flex-1 flex gap-4">
                            <input 
                              type="date" 
                              className={`form-input text-sm flex-1 ${stage.enabled ? 'bg-[#F4F1EA]' : 'bg-transparent text-[#C3B39C]'}`} 
                              value={stage.start} 
                              onChange={e => updateStageDate(stage.id, 'start', e.target.value)} 
                              disabled={!stage.enabled} 
                            />
                            <span className="text-[#8B7E74] self-center">to</span>
                            <input 
                              type="date" 
                              className={`form-input text-sm flex-1 ${stage.enabled ? 'bg-[#F4F1EA]' : 'bg-transparent text-[#C3B39C]'}`} 
                              value={stage.end} 
                              onChange={e => updateStageDate(stage.id, 'end', e.target.value)} 
                              disabled={!stage.enabled} 
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. PBL Configuration */}
                {activeTab === 'config' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-[#2A2B2A] mb-2">PBL Configuration</h3>
                    <p className="text-[#6E6259] text-sm mb-6">Set the operational rules, constraints, and policies.</p>
                    
                    <div className="grid grid-cols-2 gap-6">
                      
                      <div className="bg-white p-5 rounded-xl border border-[#E8DFD1] space-y-4 shadow-sm">
                        <h4 className="font-bold text-[#2A2B2A]">Team Rules</h4>
                        <div className="flex gap-4">
                          <FormGroup label="Min Size"><input type="number" className="form-input bg-[#F4F1EA]" defaultValue={2} /></FormGroup>
                          <FormGroup label="Max Size"><input type="number" className="form-input bg-[#F4F1EA]" defaultValue={4} /></FormGroup>
                        </div>
                        <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F4F1EA] rounded">
                          <span className="text-sm font-semibold text-[#2A2B2A]">Allow Cross-Semester Teams</span>
                          <input type="checkbox" className="form-checkbox text-[#688E75] rounded" />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F4F1EA] rounded">
                          <span className="text-sm font-semibold text-[#2A2B2A]">Allow Cross-Department Teams</span>
                          <input type="checkbox" className="form-checkbox text-[#688E75] rounded" />
                        </label>
                      </div>

                      <div className="bg-white p-5 rounded-xl border border-[#E8DFD1] space-y-4 shadow-sm">
                        <h4 className="font-bold text-[#2A2B2A]">Problem Sourcing</h4>
                        <label className="flex items-center gap-3 p-2 hover:bg-[#F4F1EA] rounded cursor-pointer">
                          <input type="checkbox" className="form-checkbox text-[#C66344] rounded" defaultChecked />
                          <span className="text-sm font-semibold text-[#2A2B2A]">Internal Faculty Proposed</span>
                        </label>
                        <label className="flex items-center gap-3 p-2 hover:bg-[#F4F1EA] rounded cursor-pointer">
                          <input type="checkbox" className="form-checkbox text-[#C66344] rounded" defaultChecked />
                          <span className="text-sm font-semibold text-[#2A2B2A]">Industry Sponsored</span>
                        </label>
                        <label className="flex items-center gap-3 p-2 hover:bg-[#F4F1EA] rounded cursor-pointer">
                          <input type="checkbox" className="form-checkbox text-[#C66344] rounded" />
                          <span className="text-sm font-semibold text-[#2A2B2A]">Student Proposed (Self-defined)</span>
                        </label>
                      </div>

                      <div className="bg-white p-5 rounded-xl border border-[#E8DFD1] space-y-4 shadow-sm col-span-2">
                        <h4 className="font-bold text-[#2A2B2A]">Compliance & Logistics</h4>
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F4F1EA] rounded">
                              <span className="text-sm font-semibold text-[#2A2B2A]">Enforce Minimum Attendance</span>
                              <input type="checkbox" className="form-checkbox text-[#688E75] rounded" defaultChecked />
                            </label>
                            <div className="mt-2 pl-2"><FormGroup label="Min Attendance (%)"><input type="number" className="form-input bg-[#F4F1EA] w-32" defaultValue={75} /></FormGroup></div>
                          </div>
                          <div className="border-l border-[#E8DFD1] pl-6">
                            <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F4F1EA] rounded">
                              <span className="text-sm font-semibold text-[#2A2B2A]">Generate E-Certificates on Completion</span>
                              <input type="checkbox" className="form-checkbox text-[#688E75] rounded" defaultChecked />
                            </label>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

const FormGroup = ({ label, children }: { label: string, children: React.ReactNode }) => (
  <div className="flex flex-col gap-2">
    <label className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider">{label}</label>
    {children}
  </div>
);

export default ProgramSetupView;
