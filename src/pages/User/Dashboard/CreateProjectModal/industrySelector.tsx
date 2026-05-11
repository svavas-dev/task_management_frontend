// @/pages/User/Dashboard/CreateProjectModal/industrySelector.tsx

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronDown, Search, Loader2, Sparkles, 
  Briefcase, TreePine, HardDrive, Factory, Zap, Droplets,
  Building2, Truck, Coffee, Laptop, Home,
  Users, Wrench, Crown, School, Heart, Music, Umbrella,
  Globe2, Microscope, Megaphone, Stethoscope, GraduationCap,
  Utensils, ShoppingBag as ShoppingBagIcon,
  Check, ChevronRight
} from "lucide-react";
import { getNicCodes } from "@/services/pis.service";

// Types (keep your existing types)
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
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [expandedDivisions, setExpandedDivisions] = useState<Set<string>>(new Set());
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
  const sectionMap: Record<string, any> = {};

  data.forEach((item) => {
    const sectionLetter = item.section;
    const divisionNumber = item.division;
    const groupNumber = item.group_code;

    // SECTION - Use the actual name from backend
    if (!sectionMap[sectionLetter]) {
      sectionMap[sectionLetter] = {
        letter: sectionLetter,
        name: item.name.split(' - ')[0] || `Section ${sectionLetter}`, // Use actual section name
        icon: sectionIcons[sectionLetter] || DefaultIcon,
        description: item.description || `Activities in section ${sectionLetter}`,
        divisions: {},
      };
    }

    const section = sectionMap[sectionLetter];

    // DIVISION - Use actual division name from backend
    if (!section.divisions[divisionNumber]) {
      const divisionName = item.name.split(' - ')[1] || `Division ${divisionNumber}`;
      section.divisions[divisionNumber] = {
        name: divisionName,
        icon: DefaultIcon,
        description: item.description || `Activities in ${divisionName}`,
        groups: {},
      };
    }

    const division = section.divisions[divisionNumber];

    // GROUP - Use actual group name from backend
    if (!division.groups[groupNumber]) {
      const groupName = item.name.split(' - ')[2] || `Group ${groupNumber}`;
      division.groups[groupNumber] = {
        code: groupNumber,
        name: groupName,
        subclasses: [],
      };
    }

    const group = division.groups[groupNumber];

    // SUBCLASS - This is the actual selectable item
    const subclassName = item.name.split(' - ').pop() || item.name;
    group.subclasses.push({
      code: item.code,
      name: subclassName,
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
        setExpandedSections(new Set());
        setExpandedDivisions(new Set());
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
            return subclass.name;
          }
        }
      }
    }
    return "Selected industry";
  };

  const handleSelectSubclass = (subclass: NICSubclass) => {
    onChange(subclass.code);
    setIsOpen(false);
    setExpandedSections(new Set());
    setExpandedDivisions(new Set());
    setSearchTerm("");
  };

  const handleSelectPopular = (industry: PopularIndustry) => {
    for (const section of nicSections) {
      for (const division of section.divisions) {
        for (const group of division.groups) {
          if (group.code.startsWith(industry.code) && group.subclasses && group.subclasses.length > 0) {
            onChange(group.subclasses[0].code);
            setIsOpen(false);
            setExpandedSections(new Set());
            setExpandedDivisions(new Set());
            setSearchTerm("");
            return;
          }
        }
      }
    }
  };

  const toggleSection = (sectionLetter: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionLetter)) {
      newExpanded.delete(sectionLetter);
    } else {
      newExpanded.add(sectionLetter);
    }
    setExpandedSections(newExpanded);
  };

  const toggleDivision = (divisionKey: string) => {
    const newExpanded = new Set(expandedDivisions);
    if (newExpanded.has(divisionKey)) {
      newExpanded.delete(divisionKey);
    } else {
      newExpanded.add(divisionKey);
    }
    setExpandedDivisions(newExpanded);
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
            {/* Search Bar */}
            <div className="p-3 border-b flex-shrink-0" style={{ borderColor: colors.border }}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.text.tertiary }} />
                <input
                  type="text"
                  placeholder="Search industries, activities, or services..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                  }}
                  className="w-full pl-9 pr-4 py-2 rounded-lg text-sm"
                  style={{
                    backgroundColor: colors.surface.dark,
                    color: colors.text.primary,
                    border: `1px solid ${colors.border}`,
                  }}
                />
              </div>
            </div>

            {/* Popular Industries - Only show when not searching */}
            {!searchTerm && (
              <div className="p-3 border-b flex-shrink-0" style={{ borderColor: colors.border }}>
                <p className="text-xs font-semibold mb-2 flex items-center gap-1" style={{ color: colors.text.secondary }}>
                  <Sparkles className="w-3 h-3" />
                  Popular Industries
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {popularIndustries.map((industry, index) => {
                    const Icon = industry.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => handleSelectPopular(industry)}
                        className="flex items-center gap-2 p-2 rounded-lg transition-all hover:scale-[1.02] text-left"
                        style={{
                          backgroundColor: colors.surface.dark,
                          border: `1px solid ${colors.border}`,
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

            {/* Industry Hierarchy - All items visible, click to expand/collapse */}
            <div className="overflow-y-auto flex-1 p-2">
              {filteredSections.map((section) => {
                const SectionIcon = section.icon;
                const isSectionExpanded = expandedSections.has(section.letter);
                
                return (
                  <div key={section.letter} className="mb-1">
                    {/* Section Header - Always visible */}
                    <button
                      onClick={() => toggleSection(section.letter)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all"
                      style={{
                        backgroundColor: colors.surface.dark,
                        color: colors.text.primary,
                      }}
                    >
                      <div className="p-2 rounded-lg flex-shrink-0" style={{ backgroundColor: colors.primary.soft }}>
                        <SectionIcon className="w-4 h-4" style={{ color: colors.primary.DEFAULT }} />
                      </div>
                      <span className="flex-1 font-medium">
                        {section.name}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform flex-shrink-0 ${isSectionExpanded ? 'rotate-90' : ''}`}
                        style={{ color: colors.text.tertiary }}
                      />
                    </button>
                    
                    {/* Divisions - Visible when section expanded */}
                    {isSectionExpanded && (
                      <div className="ml-6 mt-1 space-y-1">
                        {section.divisions.map((division, divIndex) => {
                          const divisionKey = `${section.letter}-${divIndex}`;
                          const isDivisionExpanded = expandedDivisions.has(divisionKey);
                          
                          return (
                            <div key={divIndex}>
                              {/* Division Header */}
                              <button
                                onClick={() => toggleDivision(divisionKey)}
                                className="w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between"
                                style={{
                                  backgroundColor: colors.surface.dark,
                                }}
                              >
                                <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                                  {division.name}
                                </span>
                                <ChevronRight
                                  className={`w-3 h-3 transition-transform ${isDivisionExpanded ? 'rotate-90' : ''}`}
                                  style={{ color: colors.text.tertiary }}
                                />
                              </button>

                              {/* Groups and Subclasses - Visible when division expanded */}
                              {isDivisionExpanded && (
                                <div className="ml-4 mt-1 space-y-2">
                                  {division.groups.map((group, groupIndex) => (
                                    <div key={groupIndex} className="space-y-1">
                                      {/* Group Name */}
                                      <div className="px-3 py-1">
                                        <span className="text-xs font-semibold" style={{ color: colors.text.tertiary }}>
                                          {group.name}
                                        </span>
                                      </div>
                                      {/* All Subclasses - Always visible when group is shown */}
                                      {group.subclasses?.map((subclass, subIndex) => (
                                        <button
                                          key={subIndex}
                                          onClick={() => handleSelectSubclass(subclass)}
                                          className="w-full text-left px-4 py-2 rounded-lg transition-all flex items-center justify-between gap-2"
                                          style={{
                                            backgroundColor: value === subclass.code ? colors.primary.soft : colors.surface.dark,
                                            color: colors.text.primary,
                                            border: value === subclass.code ? `1px solid ${colors.primary.light}` : `1px solid ${colors.border}`,
                                          }}
                                        >
                                          <div className="flex-1">
                                            <span className="text-sm block">
                                              {subclass.name}
                                            </span>
                                            {subclass.description && (
                                              <p className="text-xs mt-0.5" style={{ color: colors.text.tertiary }}>
                                                {subclass.description}
                                              </p>
                                            )}
                                          </div>
                                          {value === subclass.code && (
                                            <Check className="w-4 h-4 flex-shrink-0" style={{ color: colors.primary.DEFAULT }} />
                                          )}
                                          <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ 
                                            backgroundColor: colors.surface.light,
                                            color: colors.text.tertiary 
                                          }}>
                                            {subclass.code}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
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