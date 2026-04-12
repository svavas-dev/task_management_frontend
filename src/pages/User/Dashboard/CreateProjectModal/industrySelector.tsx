// @/pages/User/Dashboard/CreateProjectModal/industrySelector.tsx

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronDown, Search, Loader2, Sparkles, Layers,
  Briefcase, TreePine, HardDrive, Factory, Zap, Droplets,
  Building2, Truck, Coffee, Laptop, Home,
  Users, Wrench, Crown, School, Heart, Music, Umbrella,
  Globe2, Microscope, Megaphone, Stethoscope, GraduationCap,
  Utensils, Package, Cpu, Trophy, Theater, ShoppingBag as ShoppingBagIcon
} from "lucide-react";
import { getNicCodes } from "@/services/pis.service";

// Types
interface BackendNicCode {
  code: string;
  section: string;
  division: string;
  group_code: string;
  name: string;
  description: string;
}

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

interface IndustrySelectorProps {
  value: string;
  onChange: (code: string) => void;
  colors: any;
}

const popularIndustries: PopularIndustry[] = [
  { code: "620", name: "Software Development", icon: Laptop },
  { code: "721", name: "Research & Innovation", icon: Microscope },
  { code: "631", name: "Data Platforms", icon: Globe2 },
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
  { code: "479", name: "E-commerce", icon: ShoppingBagIcon },
];

const sectionIcons: Record<string, React.ElementType> = {
  'A': TreePine,
  'B': HardDrive,
  'C': Factory,
  'D': Zap,
  'E': Droplets,
  'F': Building2,
  'G': ShoppingBagIcon,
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

const DefaultIcon = Briefcase;

export const IndustrySelector: React.FC<IndustrySelectorProps> = ({ value, onChange, colors }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [selectedDivision, setSelectedDivision] = useState<string | null>(null);
  const [nicSections, setNicSections] = useState<NICSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNicCodes = async () => {
      try {
        setLoading(true);
        const response = await getNicCodes();
        
        const nicData = response.data?.data || response.data || [];
        
        if (!Array.isArray(nicData)) {
          console.error("Expected array but got:", nicData);
          setError("Invalid data format received from server");
          setLoading(false);
          return;
        }
        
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

  const transformNicData = (data: BackendNicCode[]): NICSection[] => {
    const sectionMap: { [key: string]: any } = {};
    
    data.forEach(item => {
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
      
      const groupKey = item.group_code;
      if (!division.groups[groupKey]) {
        division.groups[groupKey] = {
          code: groupKey,
          name: `Group ${groupKey}`,
          subclasses: [],
        };
      }
      
      const group = division.groups[groupKey];
      
      group.subclasses.push({
        code: item.code,
        name: item.name,
        description: item.description,
      });
    });
    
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

            {!searchTerm && (
              <div className="p-3 border-b flex-shrink-0" style={{ borderColor: colors.border }}>
                <p className="text-xs font-semibold mb-2 flex items-center gap-1" style={{ color: colors.text.secondary }}>
                  <Sparkles className="w-3 h-3" />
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