import React, { useState, useEffect} from 'react';
import { 
  X, Plus, Trash2, Save, CheckCircle, AlertCircle, 
  Shield, Target, Briefcase, UserCheck, Calendar, 
  Clock, Flag,
  FileText, Users, AlertTriangle, TrendingUp,
  CheckSquare, Award
} from 'lucide-react';
import { colors, CharterVersion, UserRole, RoleResponsibility, ProjectType, CriticalSuccessFactor, KRA } from '@/pages/ProjectLeader/ProjectCharter/types';
import { CSFTable } from '@/pages/ProjectLeader/ProjectCharter/components/csfTable';
import { getProjectmeta } from "@/services/pis.service";

interface Props {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean;
  projectId?: string;
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

interface FormData {
  projectName: string;
  projectType: ProjectType;
  industry: string;
  aim: string;
  mission: string;
  vision: string;
  problemIdentified: string;
  timeline: {
    startDate: string;
    endDate: string;
    milestones: any[];
  };
  rolesAndResponsibilities: RoleResponsibility[];
  risksAndAssumptions: string;
  successFactors: CriticalSuccessFactor[];
}

export const CharterEditor: React.FC<Props> = ({ 
  initialData, 
  userRole, 
  isCreatingNewVersion = false, 
  projectId,
  onSubmit, 
  onCancel 
}) => {
  const [fetchedProjectName, setFetchedProjectName] = useState('');
  const [fetchedIndustry, setFetchedIndustry] = useState('');
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);

  // Load active section from localStorage or default to 'basic'
  const [activeSection, setActiveSection] = useState(() => {
    const savedSection = sessionStorage.getItem('charterEditor_activeSection');
    return savedSection && ['basic', 'timeline', 'roles', 'risks', 'csfs'].includes(savedSection) 
      ? savedSection 
      : 'basic';
  });

  const [formData, setFormData] = useState<FormData>(() => {
    // Try to load saved form data from sessionStorage
    const savedData = sessionStorage.getItem('charterEditor_formData');
    if (savedData && !initialData) {
      try {
        return JSON.parse(savedData);
      } catch (error) {
        console.error("Error parsing saved form data:", error);
      }
    }
    
    return {
      projectName: initialData?.projectName || '',
      projectType: initialData?.projectType || 'PRODUCT' as ProjectType,
      industry: initialData?.industry || '',
      aim: initialData?.aim || initialData?.projectAim || '',
      mission: initialData?.mission || '',
      vision: initialData?.vision || '',
      problemIdentified: initialData?.problemIdentified || '',
      timeline: {
        startDate: initialData?.projectstart || initialData?.timeline?.startDate || '',
        endDate: initialData?.projectend || initialData?.timeline?.endDate || '',
        milestones: initialData?.timeline?.milestones || []
      },
      rolesAndResponsibilities: initialData?.rolesAndResponsibilities || [],
      risksAndAssumptions: initialData?.risksAndAssumptions || initialData?.risksAndChallenges || '',
      successFactors: (() => {
        try {
          if (initialData?.successFactors && Array.isArray(initialData.successFactors) && initialData.successFactors.length > 0) {
            return initialData.successFactors;
          }
          if (initialData?.csfs && Array.isArray(initialData.csfs) && initialData.csfs.length > 0) {
            return initialData.csfs.map((csf: any) => ({
              id: csf.id || `csf-${Date.now()}-${Math.random()}`,
              csf: csf.objective || '',
              kras: csf.targetOutcome ? csf.targetOutcome.split(',').map((kd: string, idx: number) => ({
                id: `kra-${Date.now()}-${idx}`,
                description: kd.trim()
              })) : [],
              weight: csf.weight || 0,
              trl: csf.projectedTRL || 1,
              startDate: csf.startDate || '',
              deadline: csf.endDate || '',
              budget: csf.projectedBudget || 0,
            }));
          }
          return [];
        } catch (error) {
          console.error("Error parsing successFactors:", error);
          return [];
        }
      })(),
    };
  });

  // Save form data to sessionStorage whenever it changes
  useEffect(() => {
    if (!initialData) { // Only save if not editing existing charter
      sessionStorage.setItem('charterEditor_formData', JSON.stringify(formData));
    }
  }, [formData, initialData]);

  // Save active section to sessionStorage
  useEffect(() => {
    sessionStorage.setItem('charterEditor_activeSection', activeSection);
  }, [activeSection]);

  const [risks, setRisks] = useState<string[]>(() => {
    const risksStr = formData.risksAndAssumptions;
    if (risksStr && typeof risksStr === 'string') {
      const filtered = risksStr.split('\n').filter((r: string) => r.trim() !== '');
      return filtered.length > 0 ? filtered : [''];
    }
    return [''];
  });

  const [newRole, setNewRole] = useState({
    role: '',
    responsibilities: [''],
    expectations: ['']
  });

  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120; // Offset for header
      
      const sections = ['basic', 'timeline', 'roles', 'risks', 'csfs'];
      let currentSection = activeSection;
      
      for (let i = sections.length - 1; i >= 0; i--) {
        const sectionId = sections[i];
        const element = document.getElementById(sectionId);
        if (element && element.offsetTop <= scrollPosition) {
          currentSection = sectionId;
          break;
        }
      }
      
      if (currentSection !== activeSection) {
        setActiveSection(currentSection);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeSection]);

  useEffect(() => {
    const fetchProjectMeta = async () => {
      if (!projectId) return;
      
      setIsLoadingMeta(true);
      try {
        const metaData = await getProjectmeta(projectId);
        if (metaData) {
          const projectNameValue = metaData.projectTitle || metaData.name || '';
          const industryValue = metaData.industry || metaData.sector || '';
          
          setFetchedProjectName(projectNameValue);
          setFetchedIndustry(industryValue);
          
          setFormData((prev: FormData) => ({
            ...prev,
            projectName: prev.projectName || projectNameValue,
            industry: prev.industry || industryValue,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch project metadata:", error);
      } finally {
        setIsLoadingMeta(false);
      }
    };

    fetchProjectMeta();
  }, [projectId]);

  const formatDate = (dateString: string): string | null => {
    if (!dateString || dateString.trim() === '') {
      return null;
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date.toISOString().split('T')[0];
  };

  // Handle navigation with smooth scroll
  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  if (!isLeader) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8" style={{ backgroundColor: colors.background }}>
        <div className="text-center p-12 rounded-2xl max-w-md w-full" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: 'rgba(200, 130, 120, 0.1)' }}>
            <Shield size={40} style={{ color: colors.danger }} />
          </div>
          <h3 className="text-xl font-semibold mb-3" style={{ color: colors.textPrimary }}>Access Denied</h3>
          <p className="text-sm mb-6" style={{ color: colors.textSecondary }}>
            Only project leaders can edit charters.
          </p>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleAddRisk = () => setRisks((prev: string[]) => [...prev, '']);
  const handleUpdateRisk = (index: number, value: string) => {
    const newRisks = [...risks];
    newRisks[index] = value;
    setRisks(newRisks);
  };
  const handleRemoveRisk = (index: number) => setRisks((prev: string[]) => prev.filter((_: string, i: number) => i !== index));

  const handleAddResponsibility = () => setNewRole((prev) => ({ ...prev, responsibilities: [...prev.responsibilities, ''] }));
  const handleUpdateResponsibility = (index: number, value: string) => {
    const newResponsibilities = [...newRole.responsibilities];
    newResponsibilities[index] = value;
    setNewRole((prev) => ({ ...prev, responsibilities: newResponsibilities }));
  };
  const handleRemoveResponsibility = (index: number) => setNewRole((prev) => ({
    ...prev,
    responsibilities: prev.responsibilities.filter((_: string, i: number) => i !== index)
  }));

  const handleAddExpectation = () => setNewRole((prev) => ({ ...prev, expectations: [...prev.expectations, ''] }));
  const handleUpdateExpectation = (index: number, value: string) => {
    const newExpectations = [...newRole.expectations];
    newExpectations[index] = value;
    setNewRole((prev) => ({ ...prev, expectations: newExpectations }));
  };
  const handleRemoveExpectation = (index: number) => setNewRole((prev) => ({
    ...prev,
    expectations: prev.expectations.filter((_: string, i: number) => i !== index)
  }));

  const handleAddRole = () => {
    if (!newRole.role) return;
    const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newRoleData: RoleResponsibility = {
      id: generateId(),
      role: newRole.role,
      stakeholderId: '',
      stakeholderName: '',
      responsibilities: newRole.responsibilities.filter((r: string) => r.trim() !== ''),
      expectations: newRole.expectations.filter((e: string) => e.trim() !== '')
    };
    setFormData((prev: FormData) => ({
      ...prev,
      rolesAndResponsibilities: [...prev.rolesAndResponsibilities, newRoleData]
    }));
    setNewRole({ role: '', responsibilities: [''], expectations: [''] });
  };

  const handleRemoveRole = (id: string) => setFormData((prev: FormData) => ({
    ...prev,
    rolesAndResponsibilities: prev.rolesAndResponsibilities.filter((r: RoleResponsibility) => r.id !== id)
  }));

  const handleUpdateCSFs = (csfs: CriticalSuccessFactor[]) => setFormData((prev: FormData) => ({ ...prev, successFactors: csfs }));

  const handleSubmit = () => {
    const cleanedRisks = risks.filter((risk: string) => risk.trim() !== '');
    const risksText = cleanedRisks.join('\n');
    const backendCSFs = formData.successFactors.map((csf: CriticalSuccessFactor) => ({
      id: csf.id,
      objective: csf.csf,
      targetOutcome: csf.kras.map((kra: KRA) => kra.description).join(', '),
      weight: csf.weight,
      projectedTRL: csf.trl,
      startDate: csf.startDate || null,
      endDate: csf.deadline || null,
      projectedBudget: csf.budget,
    }));
    const transformedData: Partial<CharterVersion> = {
      projectName: fetchedProjectName || formData.projectName,
      projectType: formData.projectType,
      industry: fetchedIndustry || formData.industry,
      projectAim: formData.aim,
      mission: formData.mission,
      vision: formData.vision,
      problemIdentified: formData.problemIdentified,
      projectstart: formatDate(formData.timeline.startDate),
      projectend: formatDate(formData.timeline.endDate),
      rolesAndResponsibilities: formData.rolesAndResponsibilities,
      risksAndAssumptions: risksText || null,
      csfs: backendCSFs,
      approvalDate: new Date().toISOString(),
      stakeholders: []
    };
    
    // Clear session storage on successful submit
    sessionStorage.removeItem('charterEditor_formData');
    sessionStorage.removeItem('charterEditor_activeSection');
    
    onSubmit(transformedData);
  };

  const isFormValid = formData.aim.trim() !== '';
  const displayProjectName = fetchedProjectName || formData.projectName || initialData?.projectName || '';
  const displayIndustry = fetchedIndustry || formData.industry || initialData?.industry || '';

  const sections = [
    { id: 'basic', label: 'Basic Info', icon: FileText },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'roles', label: 'Roles', icon: Users },
    { id: 'risks', label: 'Risks', icon: AlertTriangle },
    { id: 'csfs', label: 'CSFs & KRAs', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="sticky top-0 z-10 border-b" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  // Clear session storage when canceling
                  sessionStorage.removeItem('charterEditor_formData');
                  sessionStorage.removeItem('charterEditor_activeSection');
                  onCancel();
                }}
                className="p-2 rounded-xl transition-all"
                style={{ color: colors.textTertiary }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.highlight}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <X size={20} />
              </button>
              <div>
                <h1 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>
                  {isCreatingNewVersion ? 'Create New Version' : initialData ? 'Edit Charter' : 'Create Charter'}
                </h1>
                <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                  Fill out the form below to define your project charter
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: colors.highlight }}>
                {isFormValid ? (
                  <CheckCircle size={14} style={{ color: colors.success }} />
                ) : (
                  <AlertCircle size={14} style={{ color: colors.danger }} />
                )}
                <span className="text-xs" style={{ color: colors.textSecondary }}>
                  {isFormValid ? 'Ready to save' : 'Project aim required'}
                </span>
              </div>
              <button
                onClick={handleSubmit}
                disabled={!isFormValid}
                className={`px-5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${
                  isFormValid ? 'hover:shadow-lg' : 'opacity-50 cursor-not-allowed'
                }`}
                style={{ 
                  background: colors.gradientPrimary,
                  color: 'white'
                }}
              >
                <Save size={16} />
                {isCreatingNewVersion ? 'Create Version' : 'Save Charter'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 shrink-0 -ml-2">
            <div className="sticky top-24 space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => handleSectionClick(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      activeSection === section.id
                        ? 'shadow-sm'
                        : 'hover:bg-opacity-50'
                    }`}
                    style={{
                      backgroundColor: activeSection === section.id ? colors.highlight : 'transparent',
                      color: activeSection === section.id ? colors.primary : colors.textSecondary,
                      borderLeft: activeSection === section.id ? `2px solid ${colors.primary}` : '2px solid transparent'
                    }}
                  >
                    <Icon size={18} />
                    {section.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Form Content */}
          <div className="flex-1 space-y-8">
            {/* Basic Information Section */}
            <div id="basic" className="scroll-mt-24">
              <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
                <div className="px-6 py-5 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl" style={{ backgroundColor: colors.primary + '10' }}>
                      <Briefcase size={20} style={{ color: colors.primary }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>Basic Information</h2>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>Core project details and objectives</p>
                    </div>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
                        Project Name
                      </label>
                      <div 
                        className="w-full text-sm p-3 rounded-xl border cursor-not-allowed"
                        style={{ borderColor: colors.border, backgroundColor: colors.highlight }}
                      >
                        {isLoadingMeta ? (
                          <span style={{ color: colors.textTertiary }}>Loading...</span>
                        ) : (
                          <span style={{ color: colors.textPrimary }}>{displayProjectName || 'Not set'}</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
                        Project Type
                      </label>
                      <select
                        value={formData.projectType}
                        onChange={(e) => setFormData((prev: FormData) => ({ ...prev, projectType: e.target.value as ProjectType }))}
                        className="w-full text-sm p-3 rounded-xl border focus:outline-none focus:ring-2 transition-all"
                        style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                      >
                        <option value="PRODUCT">📦 Product Development</option>
                        <option value="SERVICE">⚙️ Service Delivery</option>
                        <option value="RESEARCH_INNOVATION">🔬 Research & Innovation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
                        Industry
                      </label>
                      <div 
                        className="w-full text-sm p-3 rounded-xl border cursor-not-allowed"
                        style={{ borderColor: colors.border, backgroundColor: colors.highlight }}
                      >
                        {isLoadingMeta ? (
                          <span style={{ color: colors.textTertiary }}>Loading...</span>
                        ) : (
                          <span style={{ color: colors.textPrimary }}>{displayIndustry || 'Not set'}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
                      Project Aim <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      value={formData.aim}
                      onChange={(e) => setFormData((prev: FormData) => ({ ...prev, aim: e.target.value }))}
                      className="w-full text-base p-4 rounded-xl border focus:outline-none focus:ring-2 transition-all"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '120px' }}
                      placeholder="Describe the project's main purpose and objectives..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide items-center gap-2" style={{ color: colors.textTertiary }}>
                        <Flag size={12} /> Mission
                      </label>
                      <textarea
                        value={formData.mission}
                        onChange={(e) => setFormData((prev: FormData) => ({ ...prev, mission: e.target.value }))}
                        className="w-full text-sm p-3 rounded-xl border focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '100px' }}
                        placeholder="What is the team's mission?"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide items-center gap-2" style={{ color: colors.textTertiary }}>
                        <Award size={12} /> Vision
                      </label>
                      <textarea
                        value={formData.vision}
                        onChange={(e) => setFormData((prev: FormData) => ({ ...prev, vision: e.target.value }))}
                        className="w-full text-sm p-3 rounded-xl border focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '100px' }}
                        placeholder="What is the long-term vision?"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
                      Problem Identified
                    </label>
                    <textarea
                      value={formData.problemIdentified}
                      onChange={(e) => setFormData((prev: FormData) => ({ ...prev, problemIdentified: e.target.value }))}
                      className="w-full text-sm p-3 rounded-xl border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '100px' }}
                      placeholder="What problem does this project solve?"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline Section */}
            <div id="timeline" className="scroll-mt-24">
              <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
                <div className="px-6 py-5 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl" style={{ backgroundColor: colors.primary + '10' }}>
                      <Clock size={20} style={{ color: colors.primary }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>Project Timeline</h2>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>Key dates and milestones</p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={formData.timeline.startDate}
                        onChange={(e) => setFormData((prev: FormData) => ({ 
                          ...prev, 
                          timeline: { ...prev.timeline, startDate: e.target.value }
                        }))}
                        className="w-full text-sm p-3 rounded-xl border focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
                        End Date
                      </label>
                      <input
                        type="date"
                        value={formData.timeline.endDate}
                        onChange={(e) => setFormData((prev: FormData) => ({ 
                          ...prev, 
                          timeline: { ...prev.timeline, endDate: e.target.value }
                        }))}
                        className="w-full text-sm p-3 rounded-xl border focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Roles & Responsibilities Section */}
            <div id="roles" className="scroll-mt-24">
              <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
                <div className="px-6 py-5 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl" style={{ backgroundColor: colors.accentWarm + '10' }}>
                        <Users size={20} style={{ color: colors.accentWarm }} />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>Roles & Responsibilities</h2>
                        <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>Define team roles and expectations</p>
                      </div>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full" style={{ backgroundColor: colors.border, color: colors.textTertiary }}>
                      {formData.rolesAndResponsibilities.length} Role{formData.rolesAndResponsibilities.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  {/* Existing Roles */}
                  {formData.rolesAndResponsibilities.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 mb-8">
                      {formData.rolesAndResponsibilities.map((role: RoleResponsibility) => (
                        <div key={role.id} className="p-5 rounded-xl transition-all hover:shadow-sm" style={{ backgroundColor: colors.highlight, border: `1px solid ${colors.border}` }}>
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.primary + '15' }}>
                                <UserCheck size={14} style={{ color: colors.primary }} />
                              </div>
                              <h3 className="text-base font-semibold" style={{ color: colors.textPrimary }}>{role.role}</h3>
                            </div>
                            <button
                              onClick={() => handleRemoveRole(role.id)}
                              className="p-1.5 rounded-lg transition-colors"
                              style={{ color: colors.danger }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(200, 130, 120, 0.1)'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {role.responsibilities && role.responsibilities.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: colors.textSecondary }}>
                                  <CheckSquare size={12} style={{ color: colors.success }} /> Responsibilities
                                </p>
                                <ul className="space-y-2">
                                  {role.responsibilities.map((resp: string, idx: number) => (
                                    <li key={idx} className="text-sm flex items-start gap-2" style={{ color: colors.textTertiary }}>
                                      <span style={{ color: colors.success }}>•</span>
                                      <span>{resp}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {role.expectations && role.expectations.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: colors.textSecondary }}>
                                  <Target size={12} style={{ color: colors.accentWarm }} /> Expectations
                                </p>
                                <ul className="space-y-2">
                                  {role.expectations.map((exp: string, idx: number) => (
                                    <li key={idx} className="text-sm flex items-start gap-2" style={{ color: colors.textTertiary }}>
                                      <span style={{ color: colors.accentWarm }}>→</span>
                                      <span>{exp}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add New Role Form */}
                  <div className="rounded-xl p-5" style={{ backgroundColor: colors.highlight, border: `1px dashed ${colors.border}` }}>
                    <p className="text-sm font-semibold mb-5 flex items-center gap-2" style={{ color: colors.textSecondary }}>
                      <Plus size={14} style={{ color: colors.primary }} />
                      Add New Role
                    </p>
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                          Role Name *
                        </label>
                        <input
                          type="text"
                          value={newRole.role}
                          onChange={(e) => setNewRole((prev) => ({ ...prev, role: e.target.value }))}
                          className="w-full text-sm p-3 rounded-xl border focus:outline-none focus:ring-2"
                          style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                          placeholder="e.g., Project Manager, Technical Lead, QA Coordinator"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                          Responsibilities
                        </label>
                        {newRole.responsibilities.map((resp: string, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 mb-2">
                            <input
                              type="text"
                              value={resp}
                              onChange={(e) => handleUpdateResponsibility(idx, e.target.value)}
                              className="flex-1 text-sm p-2.5 rounded-xl border focus:outline-none focus:ring-2"
                              style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                              placeholder={`Responsibility ${idx + 1}`}
                            />
                            {newRole.responsibilities.length > 1 && (
                              <button
                                onClick={() => handleRemoveResponsibility(idx)}
                                className="p-2 rounded-lg transition-colors"
                                style={{ color: colors.danger }}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={handleAddResponsibility}
                          className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-80"
                          style={{ color: colors.primary }}
                        >
                          <Plus size={12} /> Add Responsibility
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                          Expectations
                        </label>
                        {newRole.expectations.map((exp: string, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 mb-2">
                            <input
                              type="text"
                              value={exp}
                              onChange={(e) => handleUpdateExpectation(idx, e.target.value)}
                              className="flex-1 text-sm p-2.5 rounded-xl border focus:outline-none focus:ring-2"
                              style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                              placeholder={`Expectation ${idx + 1}`}
                            />
                            {newRole.expectations.length > 1 && (
                              <button
                                onClick={() => handleRemoveExpectation(idx)}
                                className="p-2 rounded-lg transition-colors"
                                style={{ color: colors.danger }}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={handleAddExpectation}
                          className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-80"
                          style={{ color: colors.primary }}
                        >
                          <Plus size={12} /> Add Expectation
                        </button>
                      </div>

                      <button
                        onClick={handleAddRole}
                        className="w-full px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all hover:shadow-md"
                        style={{ 
                          background: colors.gradientPrimary,
                          color: 'white'
                        }}
                        disabled={!newRole.role}
                      >
                        <Plus size={16} />
                        Add Role
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Risks & Challenges Section */}
            <div id="risks" className="scroll-mt-24">
              <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
                <div className="px-6 py-5 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl" style={{ backgroundColor: colors.warning + '10' }}>
                      <AlertTriangle size={20} style={{ color: colors.warning }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>Risks & Assumptions</h2>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>Identify potential challenges and assumptions</p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {risks.map((risk: string, index: number) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-6 text-center">
                          <span className="text-xs" style={{ color: colors.textTertiary }}>{index + 1}.</span>
                        </div>
                        <input
                          type="text"
                          value={risk}
                          onChange={(e) => handleUpdateRisk(index, e.target.value)}
                          className="flex-1 text-sm p-3 rounded-xl border focus:outline-none focus:ring-2"
                          style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                          placeholder="Describe a risk or assumption..."
                        />
                        {risks.length > 1 && (
                          <button
                            onClick={() => handleRemoveRisk(index)}
                            className="p-2 rounded-lg transition-colors"
                            style={{ color: colors.danger }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={handleAddRisk}
                      className="text-sm flex items-center gap-2 mt-3 transition-colors hover:opacity-80"
                      style={{ color: colors.primary }}
                    >
                      <Plus size={14} /> Add Risk or Assumption
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CSFs Section */}
            <div id="csfs" className="scroll-mt-24">
              <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
                <div className="px-6 py-5 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl" style={{ backgroundColor: colors.primary + '10' }}>
                      <TrendingUp size={20} style={{ color: colors.primary }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>Critical Success Factors</h2>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>Define CSFs and Key Result Areas</p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <CSFTable 
                    successFactors={formData.successFactors} 
                    readOnly={false}
                    onUpdate={handleUpdateCSFs}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharterEditor;