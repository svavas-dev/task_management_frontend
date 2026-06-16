// @/pages/User/Dashboard/CreateProjectModal.tsx/createProjectModal.tsx
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Loader2, ChevronDown, Search, 
  Target, Rocket, Compass, Map, 
  BarChart, Zap, Briefcase,
  Users, CheckCircle2,
  ArrowRight, Building2, Globe2,
  Layers, Cpu, HardDrive, Factory,
  Wrench, Package, 
  Truck, Home, Coffee, 
  School, Heart, Music, 
  ShoppingBag, Umbrella, Crown,
  TreePine, 
  Droplets, 
  Utensils, 
  Laptop, 
  Microscope, Megaphone, 
  GraduationCap, Stethoscope,
  Theater, Trophy,
  Laptop as LaptopIcon, Globe2 as Globe2Icon
} from "lucide-react";
import ReactDOM from "react-dom";
import { registerProject, getNicCodes } from "@/services/pis.service";
import { useAuth } from "@/hooks/useAuth";
import { CreateProjectModalProps } from "@/pages/User/Dashboard/types";
import SuccessNotification from "@/pages/User/Dashboard/successNotification";
import { toast } from "react-hot-toast";

// Enhanced color theme
const colors = {
  primary: {
    DEFAULT: "#993300",
    light: "#CC4400",
    dark: "#662200",
    soft: "rgba(153, 51, 0, 0.08)",
    medium: "rgba(153, 51, 0, 0.15)",
    strong: "rgba(153, 51, 0, 0.25)",
  },
  secondary: {
    warm: "#B45309",
    cool: "#6B7280",
    accent: "#F59E0B",
  },
  surface: {
    light: "#FFFFFF",
    DEFAULT: "#F9FAFB",
    dark: "#F3F4F6",
  },
  text: {
    primary: "#111827",
    secondary: "#6B7280",
    tertiary: "#9CA3AF",
    light: "#D1D5DB",
  },
  status: {
    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#6B7280",
  },
  gradients: {
    primary: "linear-gradient(135deg, #993300 0%, #CC4400 100%)",
    secondary: "linear-gradient(135deg, #CC4400 0%, #993300 100%)",
    success: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
    warm: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
    cool: "linear-gradient(135deg, #6B7280 0%, #4B5563 100%)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))",
  },
  border: "rgba(153, 51, 0, 0.15)",
  shadow: "rgba(0, 0, 0, 0.05)",
};

// Define types for NIC structure based on backend response
interface BackendNicCode {
  code: string;
  section: string;
  division: string;
  group_code: string;
  name: string;
  description: string;
}

// Define types for our UI structure
interface NICSubclass {
  code: string;
  name: string;
  description?: string;
}

interface NICGroup {
  code: string;
  name: string;
  subclasses?: NICSubclass[];
}

interface NICDivision {
  name: string;
  icon: React.ElementType;
  description: string;
  groups: NICGroup[];
}

interface NICSection {
  letter: string;
  name: string;
  icon: React.ElementType;
  description: string;
  divisions: NICDivision[];
}

interface PopularIndustry {
  code: string;
  name: string;
  icon: React.ElementType;
}

// Popular industries with their icons
const popularIndustries: PopularIndustry[] = [
  { code: "620", name: "Software Development", icon: LaptopIcon },
  { code: "721", name: "Research & Innovation", icon: Microscope },
  { code: "631", name: "Data Platforms", icon: Globe2Icon },
  { code: "731", name: "Marketing & Advertising", icon: Megaphone },
  { code: "861", name: "Healthcare", icon: Stethoscope },
  { code: "851", name: "Education", icon: GraduationCap },
  { code: "702", name: "Business Consulting", icon: Briefcase },
  { code: "561", name: "Food & Restaurants", icon: Utensils },
  { code: "620", name: "IT Consultancy", icon: Users },
  { code: "721", name: "Engineering R&D", icon: Wrench },
  { code: "631", name: "Web Platforms", icon: Globe2 },
  { code: "582", name: "Software Publishing", icon: Package },
  { code: "620", name: "Tech Services", icon: Cpu },
  { code: "851", name: "EdTech", icon: School },
  { code: "869", name: "HealthTech", icon: Heart },
  { code: "649", name: "Venture Capital", icon: Briefcase },
  { code: "931", name: "Sports & Fitness", icon: Trophy },
  { code: "900", name: "Creative Arts", icon: Theater },
  { code: "749", name: "Professional Services", icon: Briefcase },
  { code: "479", name: "E-commerce", icon: ShoppingBag },
];

// Map section letters to icons
const sectionIcons: Record<string, React.ElementType> = {
  'A': TreePine,
  'B': HardDrive,
  'C': Factory,
  'D': Zap,
  'E': Droplets,
  'F': Building2,
  'G': ShoppingBag,
  'H': Truck,
  'I': Coffee,
  'J': Laptop,
  'K': Briefcase,
  'L': Home,
  'M': Users,
  'N': Wrench,
  'O': Crown,
  'P': School,
  'Q': Heart,
  'R': Music,
  'S': Umbrella,
  'T': Home,
  'U': Globe2,
};

// Default icon for divisions without specific mapping
const DefaultIcon = Briefcase;

// Project Phases with descriptions
interface ProjectPhase {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  color: string;
  details: string;
  gradient: string;
}

const projectPhases: ProjectPhase[] = [
  {
    id: "initiation",
    name: "Initiation",
    icon: Target,
    description: "Ideation, feasibility, and project charter",
    color: colors.secondary.warm,
    details: "You're exploring ideas, assessing feasibility, and defining what success looks like. This is where great projects begin.",
    gradient: "linear-gradient(135deg, rgb(206, 158, 106), rgb(204, 160, 85))",
  },
  {
    id: "planning",
    name: "Planning",
    icon: Compass,
    description: "Scope definition, scheduling, and resource planning",
    color: colors.status.info,
    details: "Creating your roadmap - defining scope, timelines, budgets, and assembling your team. Everything's ready to go.",
    gradient: "linear-gradient(135deg, rgb(156, 141, 124), rgb(135, 157, 115))",
  },
  {
    id: "execution_phase1",
    name: "Early Execution",
    icon: Rocket,
    description: "MVP development and core features",
    color: colors.status.success,
    details: "Building the foundation, implementing core functionality, and delivering your first version.",
    gradient: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  },
  {
    id: "execution_phase2",
    name: "Active Development",
    icon: Layers,
    description: "Advanced features and optimization",
    color: colors.status.success,
    details: "Enhancing functionality, scaling infrastructure, and optimizing performance based on initial feedback.",
    gradient: "linear-gradient(135deg, rgb(115, 137, 95), rgb(135, 157, 115))",
  },
  {
    id: "control_monitoring",
    name: "Monitoring & Control",
    icon: BarChart,
    description: "Performance tracking and quality control",
    color: colors.secondary.cool,
    details: "Tracking progress, managing changes, and ensuring quality standards are met throughout the project.",
    gradient: "linear-gradient(135deg, rgb(156, 141, 124), rgb(124, 94, 66))",
  },
];

// Phase Card Component
interface PhaseCardProps {
  phase: ProjectPhase;
  isSelected: boolean;
  onClick: () => void;
}

const PhaseCard: React.FC<PhaseCardProps> = ({ phase, isSelected, onClick }) => {
  const Icon = phase.icon;
  
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative overflow-hidden rounded-xl p-4 text-left transition-all"
      style={{
        background: isSelected 
          ? phase.gradient
          : colors.surface.DEFAULT,
        border: `2px solid ${isSelected ? phase.color : colors.border}`,
        boxShadow: isSelected ? `0 10px 20px -5px ${phase.color}40` : 'none',
      }}
    >
      {isSelected && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-0 right-0 w-24 h-24 opacity-10"
          style={{
            background: `radial-gradient(circle at top right, ${phase.color}, transparent)`,
          }}
        />
      )}
      
      <div className="relative z-10">
        <div className="flex items-start gap-3">
          <div
            className="p-2 rounded-lg"
            style={{
              background: isSelected ? 'rgba(255,255,255,0.2)' : colors.primary.soft,
            }}
          >
            <Icon
              className="w-5 h-5"
              style={{ color: isSelected ? 'white' : phase.color }}
            />
          </div>
          <div className="flex-1">
            <h4
              className="font-semibold text-sm mb-1"
              style={{ color: isSelected ? 'white' : colors.text.primary }}
            >
              {phase.name}
            </h4>
            <p
              className="text-xs"
              style={{ color: isSelected ? 'rgba(255,255,255,0.9)' : colors.text.tertiary }}
            >
              {phase.description}
            </p>
          </div>
          {isSelected && (
            <CheckCircle2 className="w-5 h-5 text-white" />
          )}
        </div>
        
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 pt-3 text-xs border-t border-white/20"
            >
              <p style={{ color: 'rgba(255,255,255,0.9)' }}>
                {phase.details}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  );
};

// Industry Category Selector Component
interface IndustrySelectorProps {
  value: string;
  onChange: (code: string) => void;
}

const IndustrySelector: React.FC<IndustrySelectorProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [selectedDivision, setSelectedDivision] = useState<string | null>(null);
  const [nicSections, setNicSections] = useState<NICSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch NIC codes from backend
// Update the fetchNicCodes function in IndustrySelector component
useEffect(() => {
  const fetchNicCodes = async () => {
    try {
      setLoading(true);
      const response = await getNicCodes();
      
      // Check if response.data is the array or if it contains a data property
      const nicData = response.data?.data || response.data || [];
      
      // Ensure nicData is an array
      if (!Array.isArray(nicData)) {
        console.error("Expected array but got:", nicData);
        setError("Invalid data format received from server");
        setLoading(false);
        return;
      }
      
      // Transform backend data into UI structure
      const sections = transformNicData(nicData);
      setNicSections(sections);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch NIC codes:", err);
      setError("Failed to load industry categories");
    } finally {
      setLoading(false);
    }
  };

  fetchNicCodes();
}, []);

  // Transform backend data to UI structure - Simplified approach without complex Maps
  const transformNicData = (data: BackendNicCode[]): NICSection[] => {
    const sectionMap: { [key: string]: any } = {};
    
    data.forEach(item => {
      // Get or create section
      if (!sectionMap[item.section]) {
        sectionMap[item.section] = {
          letter: item.section,
          name: `Section ${item.section}`,
          icon: sectionIcons[item.section] || DefaultIcon,
          description: `Activities in section ${item.section}`,
          divisions: {},
        };
      }
      
      const section = sectionMap[item.section];
      
      // Get or create division
      const divisionKey = `${item.section}-${item.division}`;
      if (!section.divisions[divisionKey]) {
        section.divisions[divisionKey] = {
          name: `Division ${item.division}`,
          icon: DefaultIcon,
          description: `Activities in division ${item.division}`,
          groups: {},
        };
      }
      
      const division = section.divisions[divisionKey];
      
      // Get or create group
      const groupKey = item.group_code;
      if (!division.groups[groupKey]) {
        division.groups[groupKey] = {
          code: groupKey,
          name: `Group ${groupKey}`,
          subclasses: [],
        };
      }
      
      const group = division.groups[groupKey];
      
      // Add subclass
      group.subclasses.push({
        code: item.code,
        name: item.name,
        description: item.description,
      });
    });
    
    // Convert objects to arrays
    return Object.values(sectionMap).map((section: any) => ({
      ...section,
      divisions: Object.values(section.divisions).map((division: any) => ({
        ...division,
        groups: Object.values(division.groups),
      })),
    }));
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedSection(null);
        setSelectedDivision(null);
        setSearchTerm("");
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSelectedDisplay = () => {
    if (!value) return "Select your project's industry";
    
    // Find the selected subclass by code
    for (const section of nicSections) {
      for (const division of section.divisions) {
        for (const group of division.groups) {
          const subclass = group.subclasses?.find(s => s.code === value);
          if (subclass) {
            return `${section.name} → ${division.name} → ${group.name} → ${subclass.name}`;
          }
        }
      }
    }
    return "Selected industry";
  };

  const handleSelectSubclass = (subclass: NICSubclass) => {
    onChange(subclass.code);
    setIsOpen(false);
    setSelectedSection(null);
    setSelectedDivision(null);
    setSearchTerm("");
  };

  const handleSelectPopular = (industry: PopularIndustry) => {
    // Find the first subclass under matching group codes
    for (const section of nicSections) {
      for (const division of section.divisions) {
        for (const group of division.groups) {
          if (group.code.startsWith(industry.code) && group.subclasses && group.subclasses.length > 0) {
            onChange(group.subclasses[0].code);
            setIsOpen(false);
            setSelectedSection(null);
            setSelectedDivision(null);
            setSearchTerm("");
            return;
          }
        }
      }
    }
  };

  // Filter sections based on search term
  const filteredSections = searchTerm.trim() === "" 
    ? nicSections
    : nicSections
        .map(section => ({
          ...section,
          divisions: section.divisions
            .map(division => ({
              ...division,
              groups: division.groups
                .map(group => ({
                  ...group,
                  subclasses: group.subclasses?.filter(subclass =>
                    subclass.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    subclass.code.includes(searchTerm)
                  )
                }))
                .filter(group => group.subclasses && group.subclasses.length > 0)
            }))
            .filter(division => division.groups.length > 0)
        }))
        .filter(section => section.divisions.length > 0);

  if (loading) {
    return (
      <div 
        className="w-full px-4 py-3 rounded-xl flex items-center justify-center gap-2"
        style={{
          backgroundColor: colors.surface.dark,
          border: `1px solid ${colors.border}`,
          color: colors.text.tertiary,
        }}
      >
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading industries...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div 
        className="w-full px-4 py-3 rounded-xl flex items-center justify-center"
        style={{
          backgroundColor: colors.surface.dark,
          border: `1px solid ${colors.status.danger}`,
          color: colors.status.danger,
        }}
      >
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 rounded-xl text-left flex items-center justify-between transition-all"
        style={{
          backgroundColor: colors.surface.dark,
          border: `1px solid ${colors.border}`,
          color: value ? colors.text.primary : colors.text.tertiary,
        }}
      >
        <span className="truncate">{getSelectedDisplay()}</span>
        <ChevronDown
          className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: colors.text.tertiary }}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 rounded-xl shadow-xl overflow-hidden"
            style={{
              backgroundColor: colors.surface.light,
              border: `1px solid ${colors.border}`,
              maxHeight: '600px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Search */}
            <div className="p-3 border-b flex-shrink-0" style={{ borderColor: colors.border }}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.text.tertiary }} />
                <input
                  type="text"
                  placeholder="Search industries, activities, or services..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setSelectedSection(null);
                    setSelectedDivision(null);
                  }}
                  className="w-full pl-9 pr-4 py-2 rounded-lg text-sm"
                  style={{
                    backgroundColor: colors.surface.dark,
                    color: colors.text.primary,
                    border: `1px solid ${colors.border}`,
                  }}
                />
              </div>
              {searchTerm && (
                <p className="text-xs mt-2" style={{ color: colors.text.tertiary }}>
                  Showing {filteredSections.reduce((acc, section) => 
                    acc + section.divisions.reduce((divAcc, div) => 
                      divAcc + div.groups.reduce((groupAcc, group) => 
                        groupAcc + (group.subclasses?.length || 0), 0), 0), 0)} matching categories
                </p>
              )}
            </div>

            {/* Popular Industries Section */}
            {!searchTerm && (
              <div className="p-3 border-b flex-shrink-0" style={{ borderColor: colors.border }}>
                <p className="text-xs font-semibold mb-2" style={{ color: colors.text.secondary }}>
                  Popular Industries
                </p>
                <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-1">
                  {popularIndustries.map((industry, index) => {
                    const Icon = industry.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => handleSelectPopular(industry)}
                        className="flex items-center gap-2 p-2 rounded-lg transition-all hover:scale-[1.02]"
                        style={{
                          backgroundColor: colors.surface.dark,
                          border: '1px solid transparent',
                        }}
                      >
                        <div className="p-1.5 rounded-lg flex-shrink-0" style={{ backgroundColor: colors.primary.soft }}>
                          <Icon className="w-3.5 h-3.5" style={{ color: colors.primary.DEFAULT }} />
                        </div>
                        <span className="text-xs truncate" style={{ color: colors.text.primary }}>
                          {industry.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sections List */}
            <div className="overflow-y-auto flex-1 p-2">
              {!searchTerm && (
                <p className="text-xs font-semibold mb-2 px-2 flex items-center gap-1" style={{ color: colors.text.secondary }}>
                  <Layers className="w-3 h-3" />
                  Browse All Industries
                </p>
              )}
              
              {filteredSections.map((section) => {
                const SectionIcon = section.icon;
                const isSectionExpanded = selectedSection === section.letter;
                
                return (
                  <div key={section.letter} className="mb-2">
                    <button
                      onClick={() => {
                        setSelectedSection(isSectionExpanded ? null : section.letter);
                        setSelectedDivision(null);
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all hover:scale-[1.02]"
                      style={{
                        backgroundColor: isSectionExpanded ? colors.primary.soft : 'transparent',
                        color: colors.text.primary,
                        border: `1px solid ${isSectionExpanded ? colors.primary.light : 'transparent'}`,
                      }}
                    >
                      <div className="p-2 rounded-lg flex-shrink-0" style={{ backgroundColor: colors.primary.soft }}>
                        <SectionIcon className="w-4 h-4" style={{ color: colors.primary.DEFAULT }} />
                      </div>
                      <span className="flex-1 text-left">
                        <span className="font-semibold">{section.name}</span>
                        <span className="block text-xs mt-0.5" style={{ color: colors.text.tertiary }}>
                          {section.description}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform flex-shrink-0 ${isSectionExpanded ? 'rotate-180' : ''}`}
                        style={{ color: colors.text.tertiary }}
                      />
                    </button>
                    
                    <AnimatePresence>
                      {isSectionExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pl-12 pr-2 py-2 space-y-2">
                            {section.divisions.map((division, divIndex) => {
                              const DivisionIcon = division.icon;
                              const isDivisionExpanded = selectedDivision === division.name;
                              
                              return (
                                <div key={divIndex}>
                                  <button
                                    onClick={() => setSelectedDivision(isDivisionExpanded ? null : division.name)}
                                    className="w-full text-left px-3 py-2 rounded-lg transition-colors"
                                    style={{
                                      backgroundColor: isDivisionExpanded ? colors.primary.soft : 'transparent',
                                    }}
                                  >
                                    <div className="flex items-center gap-2">
                                      <DivisionIcon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: colors.primary.DEFAULT }} />
                                      <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                                        {division.name}
                                      </span>
                                    </div>
                                    <p className="text-xs mt-1 pl-5" style={{ color: colors.text.tertiary }}>
                                      {division.description}
                                    </p>
                                  </button>

                                  <AnimatePresence>
                                    {isDivisionExpanded && (
                                      <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        className="pl-5 mt-1 space-y-1"
                                      >
                                        {division.groups.map((group, groupIndex) => (
                                          <div key={groupIndex}>
                                            <div className="px-3 py-2">
                                              <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                                                {group.name}
                                              </span>
                                            </div>
                                            {group.subclasses?.map((subclass, subIndex) => (
                                              <button
                                                key={subIndex}
                                                onClick={() => handleSelectSubclass(subclass)}
                                                className="w-full text-left px-6 py-2 rounded-lg text-sm transition-all hover:scale-[1.02] group"
                                                style={{
                                                  backgroundColor: value === subclass.code ? colors.primary.soft : 'transparent',
                                                  color: colors.text.primary,
                                                  border: value === subclass.code ? `1px solid ${colors.primary.light}` : '1px solid transparent',
                                                }}
                                              >
                                                <span className="block text-xs" style={{ color: colors.text.secondary }}>
                                                  {subclass.name}
                                                </span>
                                                <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: colors.text.tertiary }}>
                                                  Code: {subclass.code}
                                                </span>
                                                {subclass.description && (
                                                  <p className="text-[10px] mt-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: colors.text.tertiary }}>
                                                    {subclass.description}
                                                  </p>
                                                )}
                                              </button>
                                            ))}
                                          </div>
                                        ))}
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Show message if no results */}
              {filteredSections.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm" style={{ color: colors.text.tertiary }}>
                    No categories found matching "{searchTerm}"
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Main Component
const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  setUserHasProjects,
  refreshProjects,
}) => {
  const { refreshUserProjectsCount } = useAuth();
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [industryCode, setIndustryCode] = useState("");
  const [projectPhase, setProjectPhase] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showModal, setShowModal] = useState(isOpen);
  
  const modalContentRef = useRef<HTMLDivElement>(null);

  const selectedPhaseObj = projectPhases.find(p => p.id === projectPhase);
  const selectedPhaseName = selectedPhaseObj ? selectedPhaseObj.name : "Initiation";
  const selectedPhaseGradient = selectedPhaseObj ? selectedPhaseObj.gradient : colors.gradients.primary;
  const selectedPhaseColor = selectedPhaseObj ? selectedPhaseObj.color : colors.primary.DEFAULT;
  const selectedPhaseDetails = selectedPhaseObj ? selectedPhaseObj.details : "Select a phase to see the roadmap details.";

  const getCategoryDetails = () => {
    if (!industryCode) return { name: "General Project", icon: Briefcase };
    const popular = popularIndustries.find(p => p.code === industryCode || industryCode.startsWith(p.code));
    if (popular) return { name: popular.name, icon: popular.icon };
    return { name: "Specialized Industry", icon: Briefcase };
  };

  const categoryDetails = getCategoryDetails();
  const CategoryIconPreview = categoryDetails.icon;

  const getProgressPercentage = () => {
    switch (projectPhase) {
      case "initiation": return 10;
      case "planning": return 30;
      case "execution_phase1": return 55;
      case "execution_phase2": return 75;
      case "control_monitoring": return 90;
      default: return 0;
    }
  };
  const progressPercent = getProgressPercentage();

  useEffect(() => {
    setShowModal(isOpen);
  }, [isOpen]);

  const handleCreateProjectSubmit = async () => {
    if (!teamName.trim() || !projectTitle.trim() || !industryCode || !projectPhase)
      return;

    setIsCreating(true);

    try {
      const payload = {
        Teamname: teamName,
        projectTitle,
        projectCategory: industryCode,
        projectPhase,
      };

      const response = await registerProject(payload);
      console.log("Project created:", response);

      if (setUserHasProjects) {
        setUserHasProjects(true);
      }
      
      if (refreshProjects) {
        await refreshProjects();
      }
      
      await refreshUserProjectsCount();
      
      setShowModal(false);
      setSuccessMessage(`"${projectTitle}" created successfully!`);
      setShowSuccess(true);
      
    } catch (err) {
      console.error(err);
      toast.error("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setTeamName("");
    setProjectTitle("");
    setIndustryCode("");
    setProjectPhase("");
    setShowSuccess(false);
    onClose();
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalContentRef.current && !modalContentRef.current.contains(e.target as Node)) {
      handleClose();
    }
  };

  return ReactDOM.createPortal(
    <>
      <SuccessNotification
        message={successMessage}
        isVisible={showSuccess}
        onClose={handleSuccessClose}
        duration={3000}
      />

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleOverlayClick}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(4px)'
            }}
          >
            <motion.div
              ref={modalContentRef}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                backgroundColor: colors.surface.light,
                backgroundImage: `linear-gradient(to bottom right, ${colors.surface.light}, ${colors.surface.DEFAULT})`,
                borderRadius: '1.5rem',
                padding: '2rem',
                width: '100%',
                maxWidth: '64rem',
                maxHeight: '90vh',
                overflowY: 'auto',
                border: `1px solid ${colors.border}`,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                position: 'relative',
                zIndex: 10000
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6 border-b pb-4" style={{ borderColor: colors.border }}>
                <div>
                  <h3 className="text-2xl font-bold" style={{ color: colors.text.primary }}>
                    Launch a New Project
                  </h3>
                  <p className="text-sm mt-1" style={{ color: colors.text.tertiary }}>
                    Configure and launch your project with a premium roadmap tracker
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: colors.text.secondary }}
                  disabled={isCreating}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.primary.soft}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Split Content Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Panel: Live Card Mockup (lg:col-span-5) */}
                <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: colors.text.secondary }}>
                      Live Project Card Mockup
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse text-white" style={{ background: colors.gradients.warm }}>
                      Draft Preview
                    </span>
                  </div>

                  {/* Card Container */}
                  <motion.div
                    className="relative rounded-2xl p-6 transition-all duration-300 overflow-hidden"
                    style={{
                      backgroundColor: colors.surface.light,
                      border: `1px solid ${colors.border}`,
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
                    }}
                    layout
                  >
                    {/* Top Accent Line */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1"
                      style={{
                        background: selectedPhaseGradient,
                      }}
                    />

                    {/* Category Icon and Phase Badge */}
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-all duration-300"
                        style={{
                          background: selectedPhaseGradient,
                          boxShadow: `0 8px 16px ${selectedPhaseColor}30`,
                        }}
                      >
                        <CategoryIconPreview className="w-6 h-6 text-white" />
                      </div>
                      
                      <div
                        className="px-2.5 py-1 rounded-md text-xs font-semibold text-center"
                        style={{
                          backgroundColor: `${selectedPhaseColor}15`,
                          color: selectedPhaseColor,
                          border: `1px solid ${selectedPhaseColor}30`,
                        }}
                      >
                        {selectedPhaseName}
                      </div>
                    </div>

                    {/* Titles */}
                    <div className="mb-6">
                      <h4
                        className="text-lg font-bold truncate transition-all duration-200"
                        style={{ color: projectTitle ? colors.text.primary : colors.text.tertiary }}
                      >
                        {projectTitle.trim() || "Untitled Project"}
                      </h4>
                      <p className="text-xs truncate mt-1" style={{ color: colors.text.secondary }}>
                        Team: <span className="font-medium">{teamName.trim() || "Unassigned Team"}</span>
                      </p>
                    </div>

                    {/* Progress Bar Section */}
                    <div className="space-y-2 mb-6">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span style={{ color: colors.text.tertiary }}>Progress Preview</span>
                        <span style={{ color: selectedPhaseColor }}>{progressPercent}%</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.surface.dark }}>
                        <motion.div
                          className="h-full rounded-full"
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          style={{ background: selectedPhaseGradient }}
                        />
                      </div>
                    </div>

                    {/* Preview Card Footer */}
                    <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: colors.border }}>
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                          <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] font-bold text-white shadow-sm" style={{ backgroundColor: colors.primary.DEFAULT, borderColor: colors.surface.light }}>
                            ME
                          </div>
                          <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] font-bold text-white shadow-sm" style={{ backgroundColor: colors.secondary.warm, borderColor: colors.surface.light }}>
                            JD
                          </div>
                        </div>
                        <span className="text-[10px]" style={{ color: colors.text.tertiary }}>
                          2 members initialized
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold" style={{ color: colors.status.success }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Online
                      </div>
                    </div>
                  </motion.div>

                  {/* Context Helper Card */}
                  <div className="p-4 rounded-xl border text-xs" style={{ backgroundColor: colors.surface.dark, borderColor: colors.border, color: colors.text.secondary }}>
                    <h5 className="font-semibold mb-1" style={{ color: colors.text.primary }}>Phase Strategy</h5>
                    <p className="leading-relaxed">{selectedPhaseDetails}</p>
                  </div>
                </div>

                {/* Right Panel: Form Inputs (lg:col-span-7) */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Team & Project Names */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>
                        <Users className="w-4 h-4 inline mr-2" />
                        Team Name
                      </label>
                      <input
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl transition-all"
                        style={{
                          backgroundColor: colors.surface.dark,
                          border: `1px solid ${colors.border}`,
                          color: colors.text.primary,
                        }}
                        placeholder="e.g., Innovation Labs"
                        disabled={isCreating}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>
                        <Target className="w-4 h-4 inline mr-2" />
                        Project Title
                      </label>
                      <input
                        type="text"
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl transition-all"
                        style={{
                          backgroundColor: colors.surface.dark,
                          border: `1px solid ${colors.border}`,
                          color: colors.text.primary,
                        }}
                        placeholder="What are you building?"
                        disabled={isCreating}
                      />
                    </div>
                  </div>

                  {/* Industry Category */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>
                      <Briefcase className="w-4 h-4 inline mr-2" />
                      Industry Category
                    </label>
                    <IndustrySelector value={industryCode} onChange={setIndustryCode} />
                    <p className="text-xs mt-2" style={{ color: colors.text.tertiary }}>
                      Help us understand your project's focus area
                    </p>
                  </div>

                  {/* Project Phase */}
                  <div>
                    <label className="block text-sm font-medium mb-3" style={{ color: colors.text.secondary }}>
                      <Map className="w-4 h-4 inline mr-2" />
                      Current Project Phase
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {projectPhases.map((phase) => (
                        <PhaseCard
                          key={phase.id}
                          phase={phase}
                          isSelected={projectPhase === phase.id}
                          onClick={() => setProjectPhase(phase.id)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleClose}
                      disabled={isCreating}
                      className="flex-1 px-4 py-3 font-medium rounded-xl transition-all disabled:opacity-50"
                      style={{
                        backgroundColor: colors.primary.soft,
                        color: colors.text.primary,
                        border: `1px solid ${colors.border}`,
                      }}
                      onMouseEnter={(e) => !isCreating && (e.currentTarget.style.backgroundColor = colors.primary.medium)}
                      onMouseLeave={(e) => !isCreating && (e.currentTarget.style.backgroundColor = colors.primary.soft)}
                    >
                      Cancel
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCreateProjectSubmit}
                      disabled={
                        !teamName.trim() ||
                        !projectTitle.trim() ||
                        !industryCode ||
                        !projectPhase ||
                        isCreating
                      }
                      className="flex-1 px-4 py-3 text-white font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                      style={{
                        background: colors.gradients.primary,
                      }}
                    >
                      {isCreating ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          Launch Project
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};

export default CreateProjectModal;