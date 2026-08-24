// @/pages/User/Dashboard/CreateProjectModal.tsx/createProjectModal.tsx
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Loader2, ChevronDown, Search, 
  Target, Rocket, Map, 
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
  Laptop as LaptopIcon, Globe2 as Globe2Icon,
  Lightbulb, HelpCircle, Check
} from "lucide-react";
import ReactDOM from "react-dom";
import { registerProject, getNicCodes } from "@/services/pis.service";
import { getChannels } from "@/services/chat.service";
import { useAuth } from "@/hooks/useAuth";
import { CreateProjectModalProps } from "@/pages/User/Dashboard/types";
import SuccessNotification from "@/pages/User/Dashboard/successNotification";
import { toast } from "react-hot-toast";

// Enhanced color theme — aligned with charter brown/beige
const colors = {
  primary: {
    DEFAULT: "#8B7E74",      // Signature Brown
    light: "#B8A790",        // Light Sand/Beige
    dark: "#6E6259",         // Dark Brown
    soft: "rgba(139, 126, 116, 0.08)",
    medium: "rgba(139, 126, 116, 0.15)",
    strong: "rgba(139, 126, 116, 0.25)",
  },
  secondary: {
    warm: "#BFB09C",         // Sand-beige
    cool: "#6B7280",
    accent: "#BFB09C",
  },
  surface: {
    light: "#FFFFFF",
    DEFAULT: "#FAF9F6",
    dark: "#F5F2EC",         // Soft Sand/Cream
  },
  text: {
    primary: "#3D342E",      // Muted Dark Brown/Charcoal
    secondary: "#6E6259",    // Medium Brown
    tertiary: "#8C8375",     // Sand Grey
    light: "#C4BEB3",
  },
  status: {
    success: "#2D6A4F",      // Soft Green for success indicators
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#6B7280",
  },
  gradients: {
    primary: "linear-gradient(135deg, #6E6259 0%, #8B7E74 100%)",
    secondary: "linear-gradient(135deg, #8B7E74 0%, #B8A790 100%)",
    success: "linear-gradient(135deg, #2D6A4F 0%, #3D8B63 100%)",
    warm: "linear-gradient(135deg, #BFB09C 0%, #A89888 100%)",
    cool: "linear-gradient(135deg, #6B7280 0%, #4B5563 100%)",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))",
  },
  border: "#B8A790",         // Signature Beige Border
  shadow: "rgba(139, 126, 116, 0.08)",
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

// Project Phases with descriptions - updated to Innovation Phases
interface ProjectPhase {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  color: string;
  details: string;
  gradient: string;
  outcome: string;
}

const projectPhases: ProjectPhase[] = [
  {
    id: "ideation",
    name: "Problem Identification & Validation",
    icon: Search,
    description: "Ensure the project addresses a real, meaningful problem.",
    color: "#8B7E74", // Signature Brown
    details: "Focus on understanding stakeholder needs, validating the problem through research and evidence, and defining a clear problem statement before solution development.",
    gradient: "linear-gradient(135deg, #6E6259, #8B7E74)",
    outcome: "A validated problem with a compelling justification for proceeding."
  },
  {
    id: "initiation",
    name: "Ideation & Concept Validation",
    icon: Lightbulb,
    description: "Explore, evaluate, and validate potential solution concepts.",
    color: "#A89888", // Soft Warm Brown
    details: "Generate multiple ideas, assess feasibility and value, and validate the most promising concept with users through early experiments and feedback.",
    gradient: "linear-gradient(135deg, #8B7E74, #A89888)",
    outcome: "A validated solution concept with demonstrated potential."
  },
  {
    id: "planning",
    name: "Proof of Concept (PoC)",
    icon: Cpu,
    description: "Demonstrate that the proposed solution is technically feasible.",
    color: "#BFB09C", // Signature Beige
    details: "Develop a limited implementation that verifies the core technology, methodology, or scientific principles without focusing on production quality.",
    gradient: "linear-gradient(135deg, #BFB09C, #B8A790)",
    outcome: "Evidence that the solution can work as intended."
  },
  {
    id: "execution_phase1",
    name: "Prototype",
    icon: Layers,
    description: "Build a functional representation of the solution.",
    color: "#8B7E74", // Signature Brown
    details: "Develop an interactive or working prototype that enables usability testing, functional validation, and iterative refinement based on stakeholder feedback.",
    gradient: "linear-gradient(135deg, #8B7E74, #BFB09C)",
    outcome: "A functional prototype that effectively demonstrates the proposed solution."
  },
  {
    id: "execution_phase2",
    name: "Pilot",
    icon: Rocket,
    description: "Validate the solution in a real operational environment.",
    color: "#6E6259", // Dark Brown
    details: "Deploy the solution to a limited audience or controlled setting to evaluate performance, reliability, user adoption, and operational readiness before full scale.",
    gradient: "linear-gradient(135deg, #6E6259, #8B7E74)",
    outcome: "A validated solution with real-world performance insights and recommendations."
  },
  {
    id: "control_monitoring",
    name: "Deployment",
    icon: BarChart,
    description: "Deliver the solution for full-scale adoption.",
    color: "#524A45", // Deepest Warm Grey/Brown
    details: "Transition the validated solution into production or operational use, supported by deployment planning, user enablement, monitoring, and continuous improvement.",
    gradient: "linear-gradient(135deg, #524A45, #6E6259)",
    outcome: "A fully deployed solution delivering measurable value to its intended users."
  }
];

// Phase Card Component
interface PhaseCardProps {
  phase: ProjectPhase;
  isSelected: boolean;
  onClick: () => void;
}

const getSoftBgColor = (color: string) => {
  if (color.startsWith("rgb(")) {
    return color.replace("rgb(", "rgba(").replace(")", ", 0.08)");
  }
  if (color.startsWith("#")) {
    return `${color}15`;
  }
  return color;
};

const PhaseCard: React.FC<PhaseCardProps> = ({ phase, isSelected, onClick }) => {
  const Icon = phase.icon;
  const softBg = getSoftBgColor(phase.color);
  
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative overflow-hidden rounded-xl p-4 text-left transition-all"
      style={{
        background: isSelected 
          ? softBg
          : colors.surface.DEFAULT,
        border: `2px solid ${isSelected ? phase.color : colors.border}`,
        boxShadow: isSelected ? `0 10px 20px -5px ${phase.color}25` : 'none',
      }}
    >
      
      <div className="relative z-10">
        <div className="flex items-start gap-3">
          <div
            className="p-2 rounded-lg"
            style={{
              background: isSelected ? 'rgba(255, 255, 255, 0.7)' : colors.primary.soft,
            }}
          >
            <Icon
              className="w-5 h-5"
              style={{ color: phase.color }}
            />
          </div>
          <div className="flex-1">
            <h4
              className="font-semibold text-sm mb-1"
              style={{ color: colors.text.primary }}
            >
              {phase.name}
            </h4>
            <p
              className="text-xs"
              style={{ color: colors.text.secondary }}
            >
              {phase.description}
            </p>
          </div>
          {isSelected && (
            <CheckCircle2 className="w-5 h-5" style={{ color: phase.color }} />
          )}
        </div>
        
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 pt-3 text-xs border-t"
              style={{ borderColor: colors.border }}
            >
              <p style={{ color: colors.text.secondary }}>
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
            return `[NIC ${subclass.code}] ${subclass.name} (${division.name})`;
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
        className="w-full px-4 py-3 rounded-xl flex items-center justify-center gap-2 animate-pulse"
        style={{
          backgroundColor: colors.surface.dark,
          border: `1px solid ${colors.border}`,
        }}
      >
        <div className="h-4 bg-gray-200 rounded w-1/3" />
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
              maxHeight: '300px',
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
                                                 className="w-full text-left px-5 py-2.5 rounded-lg transition-all hover:translate-x-1 group flex items-start gap-2.5"
                                                 style={{
                                                   backgroundColor: value === subclass.code ? colors.primary.soft : 'transparent',
                                                   borderLeft: `2.5px solid ${value === subclass.code ? colors.primary.DEFAULT : 'transparent'}`,
                                                 }}
                                               >
                                                 <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded shrink-0 mt-0.5 bg-[#FAF9F6] text-[#6E6259] border" style={{ borderColor: colors.border }}>
                                                   {subclass.code}
                                                 </span>
                                                 <div className="flex-1 min-w-0">
                                                   <span className="block text-xs font-semibold text-gray-700">
                                                     {subclass.name}
                                                   </span>
                                                   {subclass.description && (
                                                     <p className="text-[10px] mt-0.5 leading-relaxed text-gray-400 group-hover:text-gray-500 transition-colors">
                                                       {subclass.description}
                                                     </p>
                                                   )}
                                                 </div>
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
  const [projectPhase, setProjectPhase] = useState("ideation");
  const [isCreating, setIsCreating] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showModal, setShowModal] = useState(isOpen);
  
  const [showRoadmapGuide, setShowRoadmapGuide] = useState(false);
  const roadmapRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const modalContentRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    setShowModal(isOpen);
  }, [isOpen]);

  const handleSelectPhase = (phaseId: string) => {
    setProjectPhase(phaseId);
    setTimeout(() => {
      if (roadmapRefs.current[phaseId]) {
        roadmapRefs.current[phaseId]?.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }
    }, 100);
  };

  const mapPhaseToBackend = (phase: string): string => {
    switch (phase.toLowerCase()) {
      case "ideation":
        return "Problem Identification & Validation";
      case "initiation":
        return "Ideation & Concept Validation";
      case "planning":
        return "PoC";
      case "execution1":
      case "execution_phase1":
      case "early_execution":
        return "Prototype";
      case "execution2":
      case "execution_phase2":
      case "active_development":
        return "Pilot";
      case "monitoring":
      case "control_monitoring":
      case "monitoring_control":
        return "Deployment";
      default:
        return phase;
    }
  };

  const handleCreateProjectSubmit = async () => {
    if (!teamName.trim() || !projectTitle.trim() || !industryCode || !projectPhase)
      return;

    setIsCreating(true);

    try {
      const payload = {
        Teamname: teamName,
        projectTitle,
        projectCategory: industryCode,
        projectPhase: mapPhaseToBackend(projectPhase),
      };

      const response = await registerProject(payload);
      console.log("Project created:", response);

      // Instantly trigger Chatroom workspace auto-provisioning
      getChannels().catch(() => {});

      // Auto-create Form Builder folder for this project
      try {
        const folderName = projectTitle.trim();
        const storedFolders = JSON.parse(localStorage.getItem("form_folders") || "[]");
        if (!storedFolders.includes(folderName)) {
          storedFolders.push(folderName);
          localStorage.setItem("form_folders", JSON.stringify(storedFolders));
        }
      } catch (e) {
        console.error("Failed to auto-create project form folder:", e);
      }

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
    setProjectPhase("ideation");
    setShowSuccess(false);
    setShowRoadmapGuide(false);
    onClose();
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    handleClose();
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
              layout
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              style={{
                backgroundColor: colors.surface.light,
                backgroundImage: `linear-gradient(to bottom right, ${colors.surface.light}, ${colors.surface.DEFAULT})`,
                borderRadius: '1.5rem',
                width: '100%',
                maxWidth: showRoadmapGuide ? '75rem' : '45rem',
                maxHeight: '90vh',
                border: `1px solid ${colors.border}`,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                position: 'relative',
                zIndex: 10000,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-8 py-5 border-b shrink-0 bg-white" style={{ borderColor: colors.border }}>
                <div>
                  <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: colors.text.primary }}>
                    <Target className="w-5 h-5 text-[#8B7E74]" />
                    Launch a New Project
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: colors.text.tertiary }}>
                    Establish your project structure and map its strategic innovation journey
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const targetState = !showRoadmapGuide;
                      setShowRoadmapGuide(targetState);
                      if (targetState) {
                        setTimeout(() => {
                          roadmapRefs.current[projectPhase]?.scrollIntoView({
                            behavior: "smooth",
                            block: "nearest"
                          });
                        }, 250);
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer"
                    style={{
                      borderColor: showRoadmapGuide ? colors.primary.DEFAULT : colors.border,
                      backgroundColor: showRoadmapGuide ? colors.primary.soft : 'transparent',
                      color: showRoadmapGuide ? colors.primary.DEFAULT : colors.text.secondary
                    }}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {showRoadmapGuide ? "Hide Roadmap" : "Roadmap Guide"}
                  </button>
                  <button
                    onClick={handleClose}
                    className="p-2 rounded-lg transition-colors hover:bg-gray-100"
                    style={{ color: colors.text.secondary }}
                    disabled={isCreating}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body Content with Split Panel */}
              <div className="flex-1 flex overflow-hidden min-h-0 bg-[#FAF9F6]">
                {/* Left Side: Form */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin">
                  {/* Team & Project Names */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.text.secondary }}>
                        <Users className="w-3.5 h-3.5 inline mr-1.5" />
                        Team Name
                      </label>
                      <input
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        className="w-full px-4 py-3 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#8B7E74]/25 focus:border-[#8B7E74]"
                        style={{
                          backgroundColor: colors.surface.light,
                          border: `1px solid ${colors.border}`,
                          color: colors.text.primary,
                        }}
                        placeholder="e.g., Innovation Labs"
                        disabled={isCreating}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.text.secondary }}>
                        <Target className="w-3.5 h-3.5 inline mr-1.5" />
                        Project Title
                      </label>
                      <input
                        type="text"
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        className="w-full px-4 py-3 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#8B7E74]/25 focus:border-[#8B7E74]"
                        style={{
                          backgroundColor: colors.surface.light,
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
                    <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.text.secondary }}>
                      <Briefcase className="w-3.5 h-3.5 inline mr-1.5" />
                      Industry Category
                    </label>
                    <IndustrySelector value={industryCode} onChange={setIndustryCode} />
                    <p className="text-[10px] mt-1.5" style={{ color: colors.text.tertiary }}>
                      Help us map your project to the correct NIC segment
                    </p>
                  </div>

                  {/* Project Phase */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-xs font-bold uppercase tracking-wider" style={{ color: colors.text.secondary }}>
                        <Map className="w-3.5 h-3.5 inline mr-1.5" />
                        Current Innovation Phase
                      </label>
                      {!showRoadmapGuide && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowRoadmapGuide(true);
                            setTimeout(() => {
                              roadmapRefs.current[projectPhase]?.scrollIntoView({
                                behavior: "smooth",
                                block: "nearest"
                              });
                            }, 250);
                          }}
                          className="text-[10px] font-bold text-[#8B7E74] hover:underline flex items-center gap-1"
                        >
                          <HelpCircle className="w-3 h-3" /> Need help understanding phases?
                        </button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {projectPhases.map((phase) => (
                        <PhaseCard
                          key={phase.id}
                          phase={phase}
                          isSelected={projectPhase === phase.id}
                          onClick={() => handleSelectPhase(phase.id)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Side: Innovation Roadmap Guide */}
                <AnimatePresence>
                  {showRoadmapGuide && (
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: '42%' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ type: "spring", damping: 28, stiffness: 260 }}
                      className="border-l overflow-y-auto p-6 scrollbar-thin flex flex-col flex-1 shrink-0 bg-[#BFB09C]"
                      style={{ borderColor: colors.border }}
                    >
                      <div className="mb-6">
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#1B4332] bg-white/40 px-2 py-1 rounded">
                          Guidebook
                        </span>
                        <h4 className="text-lg font-extrabold mt-2 text-[#1B4332]">
                          Innovation Roadmap
                        </h4>
                        <p className="text-xs text-[#3D342E] mt-1 font-semibold opacity-90">
                          A sequential path showing how innovation projects validate, test, and scale their solutions.
                        </p>
                      </div>

                      <div className="relative border-l border-dashed border-[#8B7E74]/40 pl-4 ml-2 space-y-6">
                        {projectPhases.map((phase, idx) => {
                          const PhaseIcon = phase.icon;
                          const isCurrent = projectPhase === phase.id;

                          return (
                            <div
                              key={phase.id}
                              ref={(el) => { roadmapRefs.current[phase.id] = el; }}
                              className={`relative p-4 rounded-xl transition-all duration-300 ${
                                isCurrent
                                  ? "bg-white ring-2 ring-[#2D6A4F]/30 shadow-md translate-x-1"
                                  : "bg-white/50 opacity-70 hover:opacity-100"
                              }`}
                            >
                              {/* Timeline indicator node */}
                              <div
                                className={`absolute -left-[25px] top-5 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                                  isCurrent
                                    ? "bg-[#2D6A4F] border-white scale-110 shadow-sm"
                                    : "bg-[#BFB09C] border-white/50"
                                }`}
                              >
                                {isCurrent && <Check className="w-2 h-2 text-white" />}
                              </div>

                              <div className="flex items-center gap-2 mb-2">
                                <div
                                  className="p-1.5 rounded-lg"
                                  style={{
                                    backgroundColor: isCurrent ? 'rgba(45, 106, 79, 0.12)' : "#EAE3D8",
                                    color: isCurrent ? '#2D6A4F' : '#6E6259'
                                  }}
                                >
                                  <PhaseIcon className="w-4 h-4" />
                                </div>
                                <h5 className="font-bold text-xs" style={{ color: isCurrent ? '#1B4332' : colors.text.primary }}>
                                  {idx + 1}. {phase.name}
                                </h5>
                                {isCurrent && (
                                  <span className="text-[8px] font-extrabold text-[#2D6A4F] bg-[#2D6A4F]/10 px-1.5 py-0.5 rounded-full ml-auto">
                                    Selected
                                  </span>
                                )}
                              </div>

                              <div className="space-y-2">
                                <div>
                                  <span className="text-[9px] font-bold uppercase text-[#6E6259] tracking-wider">Objective</span>
                                  <p className="text-[11px] font-medium leading-relaxed mt-0.5" style={{ color: colors.text.secondary }}>
                                    {phase.details}
                                  </p>
                                </div>
                                <div className="pt-2 border-t border-[#EAE3D8]">
                                  <span className="text-[9px] font-bold uppercase text-[#6E6259] tracking-wider">Key Outcome</span>
                                  <p className="text-[11px] font-semibold mt-0.5 flex items-start gap-1 text-[#2D6A4F]">
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                    {phase.outcome}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Buttons Footer */}
              <div className="px-8 py-5 border-t flex gap-3 shrink-0 bg-white" style={{ borderColor: colors.border }}>
                <button
                  onClick={handleClose}
                  disabled={isCreating}
                  className="flex-1 px-4 py-3 text-xs font-bold rounded-xl transition-all disabled:opacity-50 border"
                  style={{
                    backgroundColor: 'transparent',
                    color: colors.text.secondary,
                    borderColor: colors.border
                  }}
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleCreateProjectSubmit}
                  disabled={
                    !teamName.trim() ||
                    !projectTitle.trim() ||
                    !industryCode ||
                    !projectPhase ||
                    isCreating
                  }
                  className="flex-1 px-4 py-3 text-xs text-white font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: colors.primary.DEFAULT,
                    boxShadow: `0 4px 12px ${colors.primary.DEFAULT}20`
                  }}
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};

export default CreateProjectModal;