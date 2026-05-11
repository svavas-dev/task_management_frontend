// @/pages/ProjectLeader/ProjectCharter/charterEditMode.tsx

// CharterEditMode.tsx
import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Trash2,
  Save,
  CheckCircle,
  AlertCircle,
  Shield,
  Target,
  Briefcase,
  UserCheck,
  Calendar,
  Clock,
  FileText,
  Users,
  AlertTriangle,
  TrendingUp,
  Flag,
  Eye as EyeIcon,
  CheckSquare,
} from "lucide-react";
import {
  CharterVersion,
  UserRole,
  ProjectType,
  CriticalSuccessFactor,
} from "./types";
import { getProjectmeta } from "@/services/pis.service";

// CSF Table Component (Internal)
const CSFTable: React.FC<{
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
}> = ({ successFactors, readOnly = false, onUpdate }) => {
  const [csfs, setCsfs] = useState<CriticalSuccessFactor[]>(successFactors);

  useEffect(() => {
    if (onUpdate) onUpdate(csfs);
  }, [csfs, onUpdate]);

  const addCSF = () => {
    setCsfs([
      ...csfs,
      {
        id: `csf-${Date.now()}-${Math.random()}`,
        csf: "",
        kras: [],
        weight: 0,
        startDate: "",
        deadline: "",
        budget: 0,
      },
    ]);
  };

  const updateCSF = (index: number, field: string, value: any) => {
    const updated = [...csfs];
    updated[index] = { ...updated[index], [field]: value };
    setCsfs(updated);
  };

  const addKRA = (csfIndex: number) => {
    const updated = [...csfs];
    updated[csfIndex].kras.push({
      id: `kra-${Date.now()}-${Math.random()}`,
      description: "",
    });
    setCsfs(updated);
  };

  const updateKRA = (csfIndex: number, kraIndex: number, value: string) => {
    const updated = [...csfs];
    updated[csfIndex].kras[kraIndex].description = value;
    setCsfs(updated);
  };

  const removeKRA = (csfIndex: number, kraIndex: number) => {
    const updated = [...csfs];
    updated[csfIndex].kras.splice(kraIndex, 1);
    setCsfs(updated);
  };

  const removeCSF = (index: number) =>
    setCsfs(csfs.filter((_, i) => i !== index));
  const totalWeight = csfs.reduce((sum, csf) => sum + csf.weight, 0);

  return (
    <div className="space-y-4">
      {csfs.map((csf, idx) => (
        <div
          key={csf.id}
          className="rounded-lg border p-4"
          style={{ borderColor: "#E5E7EB", backgroundColor: "#FFFFFF" }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <input
                type="text"
                value={csf.csf}
                onChange={(e) => updateCSF(idx, "csf", e.target.value)}
                disabled={readOnly}
                className="w-full text-base font-semibold p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: "#E5E7EB",
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
                placeholder="Enter Critical Success Factor..."
              />
            </div>
            {!readOnly && (
              <button
                onClick={() => removeCSF(idx)}
                className="ml-2 p-2 rounded-md text-[#EF4444] hover:bg-red-50"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs mb-1 text-[#6B7280]">
                Weight (%)
              </label>
              <input
                type="number"
                value={csf.weight}
                onChange={(e) =>
                  updateCSF(idx, "weight", parseInt(e.target.value) || 0)
                }
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: "#E5E7EB",
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
                min="0"
                max="100"
              />
            </div>
            <div>
              <label className="block text-xs mb-1 text-[#6B7280]">
                Start Date
              </label>
              <input
                type="date"
                value={csf.startDate}
                onChange={(e) => updateCSF(idx, "startDate", e.target.value)}
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: "#E5E7EB",
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1 text-[#6B7280]">
                Deadline
              </label>
              <input
                type="date"
                value={csf.deadline}
                onChange={(e) => updateCSF(idx, "deadline", e.target.value)}
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: "#E5E7EB",
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1 text-[#6B7280]">
                Budget
              </label>
              <input
                type="number"
                value={csf.budget}
                onChange={(e) =>
                  updateCSF(idx, "budget", parseInt(e.target.value) || 0)
                }
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: "#E5E7EB",
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
                placeholder="Amount in INR"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs mb-2 text-[#6B7280]">
              Key Result Areas (KRAs)
            </label>
            <div className="space-y-2">
              {csf.kras.map((kra, kidx) => (
                <div key={kra.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={kra.description}
                    onChange={(e) => updateKRA(idx, kidx, e.target.value)}
                    disabled={readOnly}
                    className="flex-1 text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                    style={{
                      borderColor: "#E5E7EB",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder={`KRA ${kidx + 1}`}
                  />
                  {!readOnly && csf.kras.length > 0 && (
                    <button
                      onClick={() => removeKRA(idx, kidx)}
                      className="p-2 rounded-md text-[#EF4444] hover:bg-red-50"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              {!readOnly && (
                <button
                  onClick={() => addKRA(idx)}
                  className="text-sm flex items-center gap-1 mt-2 text-[#993300]"
                >
                  <Plus size={14} /> Add KRA
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      {!readOnly && (
        <button
          onClick={addCSF}
          className="w-full p-3 rounded-lg border-2 border-dashed hover:shadow-sm flex items-center justify-center gap-2"
          style={{ borderColor: "#E5E7EB", color: "#993300" }}
        >
          <Plus size={16} />
          Add Critical Success Factor
        </button>
      )}
      {csfs.length > 0 && (
        <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
          <div className="text-right">
            <p className="text-xs text-[#6B7280]">
              Total Weight:{" "}
              <span
                className={`font-semibold ${totalWeight === 100 ? "text-green-600" : totalWeight > 100 ? "text-red-600" : "text-yellow-600"}`}
              >
                {totalWeight}%
              </span>
            </p>
            {totalWeight !== 100 && !readOnly && (
              <p className="text-xs mt-1 text-[#F59E0B]">
                {totalWeight < 100
                  ? `Need ${100 - totalWeight}% more to reach 100%`
                  : `Reduce by ${totalWeight - 100}% to reach 100%`}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface CharterEditModeProps {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean;
  projectId?: string;
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

export const CharterEditMode: React.FC<CharterEditModeProps> = ({
  initialData,
  userRole,
  isCreatingNewVersion = false,
  projectId,
  onSubmit,
  onCancel,
}) => {
  const [fetchedProjectName, setFetchedProjectName] = useState("");
  const [fetchedIndustry, setFetchedIndustry] = useState("");
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);
  const [activeSection, setActiveSection] = useState("basic");

  const [formData, setFormData] = useState({
    projectName: initialData?.projectName || "",
    projectType: initialData?.projectType || ("PRODUCT" as ProjectType),
    industry: initialData?.industry || "",
    aim: initialData?.aim || initialData?.projectAim || "",
    mission: initialData?.mission || "",
    vision: initialData?.vision || "",
    problemIdentified: initialData?.problemIdentified || "",
    timeline: {
      startDate:
        initialData?.projectstart || initialData?.timeline?.startDate || "",
      endDate: initialData?.projectend || initialData?.timeline?.endDate || "",
      milestones: [],
    },
    rolesAndResponsibilities: initialData?.rolesAndResponsibilities || [],
    risksAndAssumptions:
      initialData?.risksAndAssumptions || initialData?.risksAndChallenges || "",
    successFactors: initialData?.successFactors || [],
  });

  const [risks, setRisks] = useState<string[]>(() => {
    const risksStr = formData.risksAndAssumptions;
    if (risksStr && typeof risksStr === "string") {
      const filtered = risksStr.split("\n").filter((r) => r.trim());
      return filtered.length > 0 ? filtered : [""];
    }
    return [""];
  });

  const [newRole, setNewRole] = useState({
    role: "",
    responsibilities: [""],
    expectations: [""],
  });

  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  useEffect(() => {
    const fetchProjectMeta = async () => {
      if (!projectId) return;
      setIsLoadingMeta(true);
      try {
        const metaData = await getProjectmeta(projectId);
        if (metaData) {
          const projectNameValue = metaData.projectTitle || metaData.name || "";
          const industryValue = metaData.industry || metaData.sector || "";
          setFetchedProjectName(projectNameValue);
          setFetchedIndustry(industryValue);
          setFormData((prev) => ({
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

  const formatDateForBackend = (dateString: string): string | null => {
    if (!dateString?.trim()) return null;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date.toISOString().split("T")[0];
  };

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAddRisk = () => setRisks([...risks, ""]);
  const handleUpdateRisk = (index: number, value: string) => {
    const newRisks = [...risks];
    newRisks[index] = value;
    setRisks(newRisks);
  };
  const handleRemoveRisk = (index: number) =>
    setRisks(risks.filter((_, i) => i !== index));

  const handleAddResponsibility = () =>
    setNewRole((prev) => ({
      ...prev,
      responsibilities: [...prev.responsibilities, ""],
    }));
  const handleUpdateResponsibility = (index: number, value: string) => {
    const newResp = [...newRole.responsibilities];
    newResp[index] = value;
    setNewRole((prev) => ({ ...prev, responsibilities: newResp }));
  };
  const handleRemoveResponsibility = (index: number) =>
    setNewRole((prev) => ({
      ...prev,
      responsibilities: prev.responsibilities.filter((_, i) => i !== index),
    }));

  const handleAddExpectation = () =>
    setNewRole((prev) => ({
      ...prev,
      expectations: [...prev.expectations, ""],
    }));
  const handleUpdateExpectation = (index: number, value: string) => {
    const newExp = [...newRole.expectations];
    newExp[index] = value;
    setNewRole((prev) => ({ ...prev, expectations: newExp }));
  };
  const handleRemoveExpectation = (index: number) =>
    setNewRole((prev) => ({
      ...prev,
      expectations: prev.expectations.filter((_, i) => i !== index),
    }));

  const handleAddRole = () => {
    if (!newRole.role) return;
    setFormData((prev) => ({
      ...prev,
      rolesAndResponsibilities: [
        ...prev.rolesAndResponsibilities,
        {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          role: newRole.role,
          stakeholderId: "",
          stakeholderName: "",
          responsibilities: newRole.responsibilities.filter((r) => r.trim()),
          expectations: newRole.expectations.filter((e) => e.trim()),
        },
      ],
    }));
    setNewRole({ role: "", responsibilities: [""], expectations: [""] });
  };

  const handleRemoveRole = (id: string) =>
    setFormData((prev) => ({
      ...prev,
      rolesAndResponsibilities: prev.rolesAndResponsibilities.filter(
        (r) => r.id !== id,
      ),
    }));

  const handleUpdateCSFs = (csfs: CriticalSuccessFactor[]) =>
    setFormData((prev) => ({ ...prev, successFactors: csfs }));

  const handleSubmit = () => {
    const transformedData: Partial<CharterVersion> = {
      projectName: fetchedProjectName || formData.projectName,
      projectType: formData.projectType,
      industry: fetchedIndustry || formData.industry,
      projectAim: formData.aim,
      mission: formData.mission,
      vision: formData.vision,
      problemIdentified: formData.problemIdentified,
      projectstart: formatDateForBackend(formData.timeline.startDate),
      projectend: formatDateForBackend(formData.timeline.endDate),
      rolesAndResponsibilities: formData.rolesAndResponsibilities,
      risksAndAssumptions: risks.filter((r) => r.trim()).join("\n") || null,
      successFactors: formData.successFactors,
      approvalDate: new Date().toISOString(),
      stakeholders: [],
    };
    onSubmit(transformedData);
  };

  const isFormValid = formData.aim.trim() !== "";
  const displayProjectName =
    fetchedProjectName ||
    formData.projectName ||
    initialData?.projectName ||
    "";
  const displayIndustry =
    fetchedIndustry || formData.industry || initialData?.industry || "";

  const sections = [
    { id: "basic", label: "Basic Info", icon: FileText },
    { id: "timeline", label: "Timeline", icon: Calendar },
    { id: "roles", label: "Roles", icon: Users },
    { id: "risks", label: "Risks", icon: AlertTriangle },
    { id: "csfs", label: "CSFs & KRAs", icon: TrendingUp },
  ];

  if (!isLeader) {
    return (
      <div className="w-full bg-[#F9FAFB]">
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#993300] bg-opacity-10">
            <Shield size={40} className="text-[#993300]" />
          </div>
          <h3 className="text-xl font-semibold mb-3 text-[#111827]">
            Access Denied
          </h3>
          <p className="text-sm mb-6 text-[#4B5563]">
            Only project leaders can edit charters.
          </p>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 rounded-md text-sm font-medium border border-[#E5E7EB] text-[#4B5563] hover:bg-gray-50"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F9FAFB]">
      {/* Header */}
      <div
        className="sticky top-0 z-10 border-b bg-white"
        style={{ borderColor: "#E5E7EB" }}
      >
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onCancel}
                className="p-2 rounded-md text-[#6B7280] hover:bg-gray-100"
              >
                <X size={20} />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-[#111827]">
                  {isCreatingNewVersion
                    ? "Create New Version"
                    : initialData
                      ? "Edit Charter"
                      : "Create Charter"}
                </h1>
                <p className="text-xs mt-0.5 text-[#6B7280]">
                  Fill out the form below to define your project charter
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F9FAFB]">
                {isFormValid ? (
                  <CheckCircle size={14} className="text-[#10B981]" />
                ) : (
                  <AlertCircle size={14} className="text-[#EF4444]" />
                )}
                <span className="text-xs text-[#4B5563]">
                  {isFormValid ? "Ready to save" : "Project aim required"}
                </span>
              </div>
              <button
                onClick={handleSubmit}
                disabled={!isFormValid}
                className={`px-5 py-2 rounded-md text-sm font-medium flex items-center gap-2 ${isFormValid ? "hover:shadow-md" : "opacity-50 cursor-not-allowed"}`}
                style={{
                  background: "linear-gradient(135deg, #993300, #CC4400)",
                  color: "white",
                }}
              >
                <Save size={16} />
                {isCreatingNewVersion ? "Create Version" : "Save Charter"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto">
          {/* Sidebar */}
          <div className="lg:w-64 shrink-0 -ml-2">
            <div className="sticky top-24 space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => handleSectionClick(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all ${activeSection === section.id ? "shadow-sm" : "hover:bg-opacity-50"}`}
                    style={{
                      backgroundColor:
                        activeSection === section.id
                          ? "#F9FAFB"
                          : "transparent",
                      color:
                        activeSection === section.id ? "#993300" : "#4B5563",
                      borderLeft:
                        activeSection === section.id
                          ? "2px solid #993300"
                          : "2px solid transparent",
                    }}
                  >
                    <Icon size={18} />
                    {section.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Form */}
          <div className="flex-1 space-y-8">
            {/* Basic Info */}
            <div id="basic" className="scroll-mt-24">
              <div className="rounded-lg border overflow-hidden bg-white border-[#E5E7EB]">
                <div
                  className="px-6 py-5 border-b bg-[#F9FAFB]"
                  style={{ borderColor: "#E5E7EB" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-[#99330010]">
                      <Briefcase size={20} style={{ color: "#993300" }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Basic Information
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Core project details and objectives
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase text-[#6B7280]">
                        Project Name
                      </label>
                      <div className="w-full text-sm p-3 rounded-md border cursor-not-allowed bg-[#F9FAFB] border-[#E5E7EB]">
                        {isLoadingMeta ? (
                          <span className="text-[#6B7280]">Loading...</span>
                        ) : (
                          <span className="text-[#111827]">
                            {displayProjectName || "Not set"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase text-[#6B7280]">
                        Project Type
                      </label>
                      <select
                        value={formData.projectType}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            projectType: e.target.value as ProjectType,
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827]"
                      >
                        <option value="PRODUCT">Product Development</option>
                        <option value="SERVICE">Service Delivery</option>
                        <option value="RESEARCH_INNOVATION">
                          Research & Innovation
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase text-[#6B7280]">
                        Industry
                      </label>
                      <div className="w-full text-sm p-3 rounded-md border cursor-not-allowed bg-[#F9FAFB] border-[#E5E7EB]">
                        {isLoadingMeta ? (
                          <span className="text-[#6B7280]">Loading...</span>
                        ) : (
                          <span className="text-[#111827]">
                            {displayIndustry || "Not set"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase text-[#6B7280]">
                      Project Aim <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      value={formData.aim}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          aim: e.target.value,
                        }))
                      }
                      className="w-full text-base p-4 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827] min-h-[120px]"
                      placeholder="Describe the project's main purpose and objectives..."
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase items-center gap-2 text-[#6B7280]">
                        <Flag size={12} /> Mission
                      </label>
                      <textarea
                        value={formData.mission}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            mission: e.target.value,
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827] min-h-[100px]"
                        placeholder="What is the team's mission?"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-2 uppercase flex items-center gap-2 text-[#6B7280]">
                        <EyeIcon size={12} /> Vision
                      </label>
                      <textarea
                        value={formData.vision}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            vision: e.target.value,
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827] min-h-[100px]"
                        placeholder="What is the long-term vision?"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase text-[#6B7280]">
                      Problem Identified
                    </label>
                    <textarea
                      value={formData.problemIdentified}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          problemIdentified: e.target.value,
                        }))
                      }
                      className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827] min-h-[100px]"
                      placeholder="What problem does this project solve?"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div id="timeline" className="scroll-mt-24">
              <div className="rounded-lg border overflow-hidden bg-white border-[#E5E7EB]">
                <div
                  className="px-6 py-5 border-b bg-[#F9FAFB]"
                  style={{ borderColor: "#E5E7EB" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-[#99330010]">
                      <Clock size={20} style={{ color: "#993300" }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Project Timeline
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Key dates and milestones
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase text-[#6B7280]">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={formData.timeline.startDate}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            timeline: {
                              ...prev.timeline,
                              startDate: e.target.value,
                            },
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase text-[#6B7280]">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={formData.timeline.endDate}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            timeline: {
                              ...prev.timeline,
                              endDate: e.target.value,
                            },
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Roles & Responsibilities */}
            <div id="roles" className="scroll-mt-24">
              <div className="rounded-lg border overflow-hidden bg-white border-[#E5E7EB]">
                <div
                  className="px-6 py-5 border-b bg-[#F9FAFB]"
                  style={{ borderColor: "#E5E7EB" }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-md bg-[#CC440010]">
                        <Users size={20} style={{ color: "#CC4400" }} />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-[#111827]">
                          Roles & Responsibilities
                        </h2>
                        <p className="text-xs mt-0.5 text-[#6B7280]">
                          Define team roles and expectations
                        </p>
                      </div>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-[#E5E7EB] text-[#6B7280]">
                      {formData.rolesAndResponsibilities.length} Role
                      {formData.rolesAndResponsibilities.length !== 1
                        ? "s"
                        : ""}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 gap-4 mb-8">
                    {formData.rolesAndResponsibilities.map((role) => (
                      <div
                        key={role.id}
                        className="p-5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB]"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-md flex items-center justify-center bg-[#99330015]">
                              <UserCheck
                                size={14}
                                style={{ color: "#993300" }}
                              />
                            </div>
                            <h3 className="text-base font-semibold text-[#111827]">
                              {role.role}
                            </h3>
                          </div>
                          <button
                            onClick={() => handleRemoveRole(role.id)}
                            className="p-1.5 rounded-md text-[#EF4444] hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {role.responsibilities?.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold mb-3 flex items-center gap-2 text-[#4B5563]">
                                <CheckSquare
                                  size={12}
                                  className="text-[#10B981]"
                                />{" "}
                                Responsibilities
                              </p>
                              <ul className="space-y-2">
                                {role.responsibilities.map((resp, idx) => (
                                  <li
                                    key={idx}
                                    className="text-sm flex items-start gap-2 text-[#6B7280]"
                                  >
                                    <span className="text-[#10B981]">•</span>
                                    <span>{resp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {role.expectations?.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold mb-3 flex items-center gap-2 text-[#4B5563]">
                                <Target size={12} className="text-[#CC4400]" />{" "}
                                Expectations
                              </p>
                              <ul className="space-y-2">
                                {role.expectations.map((exp, idx) => (
                                  <li
                                    key={idx}
                                    className="text-sm flex items-start gap-2 text-[#6B7280]"
                                  >
                                    <span className="text-[#CC4400]">→</span>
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
                  <div className="rounded-lg p-5 bg-[#F9FAFB] border border-dashed border-[#E5E7EB]">
                    <p className="text-sm font-semibold mb-5 flex items-center gap-2 text-[#4B5563]">
                      <Plus size={14} style={{ color: "#993300" }} />
                      Add New Role
                    </p>
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-medium mb-2 text-[#6B7280]">
                          Role Name *
                        </label>
                        <input
                          type="text"
                          value={newRole.role}
                          onChange={(e) =>
                            setNewRole((prev) => ({
                              ...prev,
                              role: e.target.value,
                            }))
                          }
                          className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827]"
                          placeholder="e.g., Project Manager, Technical Lead, QA Coordinator"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-2 text-[#6B7280]">
                          Responsibilities
                        </label>
                        {newRole.responsibilities.map((resp, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 mb-2"
                          >
                            <input
                              type="text"
                              value={resp}
                              onChange={(e) =>
                                handleUpdateResponsibility(idx, e.target.value)
                              }
                              className="flex-1 text-sm p-2.5 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827]"
                              placeholder={`Responsibility ${idx + 1}`}
                            />
                            {newRole.responsibilities.length > 1 && (
                              <button
                                onClick={() => handleRemoveResponsibility(idx)}
                                className="p-2 rounded-md text-[#EF4444] hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={handleAddResponsibility}
                          className="text-xs flex items-center gap-1 mt-2 text-[#993300]"
                        >
                          <Plus size={12} /> Add Responsibility
                        </button>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-2 text-[#6B7280]">
                          Expectations
                        </label>
                        {newRole.expectations.map((exp, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 mb-2"
                          >
                            <input
                              type="text"
                              value={exp}
                              onChange={(e) =>
                                handleUpdateExpectation(idx, e.target.value)
                              }
                              className="flex-1 text-sm p-2.5 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827]"
                              placeholder={`Expectation ${idx + 1}`}
                            />
                            {newRole.expectations.length > 1 && (
                              <button
                                onClick={() => handleRemoveExpectation(idx)}
                                className="p-2 rounded-md text-[#EF4444] hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={handleAddExpectation}
                          className="text-xs flex items-center gap-1 mt-2 text-[#993300]"
                        >
                          <Plus size={12} /> Add Expectation
                        </button>
                      </div>
                      <button
                        onClick={handleAddRole}
                        className="w-full px-4 py-2.5 rounded-md text-sm font-medium flex items-center justify-center gap-2 hover:shadow-md"
                        style={{
                          background:
                            "linear-gradient(135deg, #993300, #CC4400)",
                          color: "white",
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

            {/* Risks */}
            <div id="risks" className="scroll-mt-24">
              <div className="rounded-lg border overflow-hidden bg-white border-[#E5E7EB]">
                <div
                  className="px-6 py-5 border-b bg-[#F9FAFB]"
                  style={{ borderColor: "#E5E7EB" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-[#F59E0B10]">
                      <AlertTriangle size={20} style={{ color: "#F59E0B" }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Risks & Assumptions
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Identify potential challenges and assumptions
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {risks.map((risk, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-6 text-center">
                          <span className="text-xs text-[#6B7280]">
                            {index + 1}.
                          </span>
                        </div>
                        <input
                          type="text"
                          value={risk}
                          onChange={(e) =>
                            handleUpdateRisk(index, e.target.value)
                          }
                          className="flex-1 text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white border-[#E5E7EB] text-[#111827]"
                          placeholder="Describe a risk or assumption..."
                        />
                        {risks.length > 1 && (
                          <button
                            onClick={() => handleRemoveRisk(index)}
                            className="p-2 rounded-md text-[#EF4444] hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={handleAddRisk}
                      className="text-sm flex items-center gap-2 mt-3 text-[#993300]"
                    >
                      <Plus size={14} /> Add Risk or Assumption
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CSFs */}
            <div id="csfs" className="scroll-mt-24">
              <div className="rounded-lg border overflow-hidden bg-white border-[#E5E7EB]">
                <div
                  className="px-6 py-5 border-b bg-[#F9FAFB]"
                  style={{ borderColor: "#E5E7EB" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-[#99330010]">
                      <TrendingUp size={20} style={{ color: "#993300" }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Critical Success Factors
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Define CSFs and Key Result Areas
                      </p>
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
