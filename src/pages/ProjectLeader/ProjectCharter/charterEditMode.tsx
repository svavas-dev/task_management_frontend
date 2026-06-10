// @/pages/ProjectLeader/ProjectCharter/charterEditMode.tsx

import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  X,
  Plus,
  Trash2,
  Save,
  Shield,
  Target,
  Briefcase,
  UserCheck,
  Calendar,
  Users,
  AlertTriangle,
  TrendingUp,
  CheckSquare,
} from "lucide-react";
import {
  CharterVersion,
  UserRole,
  ProjectType,
  CriticalSuccessFactor,
  CSF,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { getProjectmeta } from "@/services/pis.service";

// CSF Table Component (Internal)
const CSFTable: React.FC<{
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
  onValidationChange?: (isValid: boolean) => void;
}> = ({ successFactors, readOnly = false, onUpdate, onValidationChange }) => {
  const [csfs, setCsfs] = useState<CriticalSuccessFactor[]>(successFactors);
  const [weightError, setWeightError] = useState<string>("");

  useEffect(() => {
    setCsfs(successFactors);
  }, [successFactors]);

  useEffect(() => {
    const totalWeight = csfs.reduce((sum, csf) => sum + csf.weight, 0);

    if (totalWeight > 100) {
      setWeightError(
        `Total weight (${totalWeight}%) exceeds 100%. Please reduce by ${totalWeight - 100}%.`,
      );
      if (onValidationChange) onValidationChange(false);
    } else if (totalWeight < 100 && csfs.length > 0) {
      setWeightError(
        `Total weight (${totalWeight}%) is less than 100%. Need ${100 - totalWeight}% more.`,
      );
      if (onValidationChange) onValidationChange(false);
    } else {
      setWeightError("");
      if (onValidationChange) onValidationChange(true);
    }
  }, [csfs]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(csfs);
    }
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

    if (field === "startDate" && updated[index].deadline) {
      if (
        value &&
        updated[index].deadline &&
        new Date(value) > new Date(updated[index].deadline)
      ) {
        toast.error("Start date cannot be after deadline.");
        updated[index][field] = "";
        setCsfs(updated);
        return;
      }
    }
    if (field === "deadline" && updated[index].startDate) {
      if (
        value &&
        updated[index].startDate &&
        new Date(value) < new Date(updated[index].startDate)
      ) {
        toast.error("Deadline cannot be before start date.");
        updated[index][field] = "";
        setCsfs(updated);
        return;
      }
    }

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
    <div className="space-y-6">
      {csfs.map((csf, idx) => (
        <div
          key={csf.id}
          className="rounded-lg p-5 shadow-sm"
          style={{
            border: `1px solid rgba(139, 105, 73, 0.25)`,
            backgroundColor: "#FFFFFF",
          }}
        >
          {/* CSF Title - Full width */}
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2 text-[#4B5563]">
              Critical Success Factor *
            </label>
            <div className="flex items-start gap-2">
              <input
                type="text"
                value={csf.csf}
                onChange={(e) => updateCSF(idx, "csf", e.target.value)}
                disabled={readOnly}
                className="flex-1 text-base font-medium p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300]"
                style={{
                  border: `1px solid rgba(139, 105, 73, 0.3)`,
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
                placeholder="Enter Critical Success Factor..."
              />
              {!readOnly && (
                <button
                  onClick={() => removeCSF(idx)}
                  className="p-2 rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                  style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Weight - Left/Right Layout */}
          <div className="flex flex-col md:flex-row md:items-center mb-4">
            <div className="md:w-1/4 mb-2 md:mb-0">
              <label className="block text-sm font-semibold text-[#4B5563]">
                Weight (%) *
              </label>
            </div>
            <div className="md:w-3/4">
              <input
                type="number"
                value={csf.weight}
                onChange={(e) => {
                  let newWeight = parseInt(e.target.value) || 0;
                  if (newWeight < 0) newWeight = 0;
                  if (newWeight > 100) newWeight = 100;
                  updateCSF(idx, "weight", newWeight);
                }}
                disabled={readOnly}
                className="w-full md:w-1/2 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300]"
                style={{
                  border: `1px solid rgba(139, 105, 73, 0.3)`,
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
                min="0"
                max="100"
              />
            </div>
          </div>

          {/* Start Date & Deadline - On same line */}
          <div className="flex flex-col md:flex-row md:items-center mb-4">
            <div className="md:w-1/4 mb-2 md:mb-0">
              <label className="block text-sm font-semibold text-[#4B5563]">
                Timeline
              </label>
            </div>
            <div className="md:w-3/4">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="date"
                  value={csf.startDate}
                  onChange={(e) => updateCSF(idx, "startDate", e.target.value)}
                  disabled={readOnly}
                  className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300]"
                  style={{
                    border: `1px solid rgba(139, 105, 73, 0.3)`,
                    backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                    color: "#111827",
                  }}
                  placeholder="Start Date"
                />
                <span className="text-center text-[#6B7280] self-center hidden sm:block">
                  →
                </span>
                <input
                  type="date"
                  value={csf.deadline}
                  onChange={(e) => updateCSF(idx, "deadline", e.target.value)}
                  disabled={readOnly}
                  className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300]"
                  style={{
                    border: `1px solid rgba(139, 105, 73, 0.3)`,
                    backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                    color: "#111827",
                  }}
                  placeholder="Deadline"
                />
              </div>
            </div>
          </div>

          {/* Budget - Left/Right Layout */}
          <div className="flex flex-col md:flex-row md:items-center mb-4">
            <div className="md:w-1/4 mb-2 md:mb-0">
              <label className="block text-sm font-semibold text-[#4B5563]">
                Budget (INR)
              </label>
            </div>
            <div className="md:w-3/4">
              <input
                type="number"
                value={csf.budget}
                onChange={(e) =>
                  updateCSF(idx, "budget", parseInt(e.target.value) || 0)
                }
                disabled={readOnly}
                className="w-full md:w-1/2 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300]"
                style={{
                  border: `1px solid rgba(139, 105, 73, 0.3)`,
                  backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                  color: "#111827",
                }}
                placeholder="Amount in INR"
              />
            </div>
          </div>

          {/* KRAs Section - Full width */}
          <div className="mt-4">
            <label className="block text-sm font-semibold mb-2 text-[#4B5563]">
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
                    className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300]"
                    style={{
                      border: `1px solid rgba(139, 105, 73, 0.3)`,
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder={`KRA ${kidx + 1}`}
                  />
                  {!readOnly && csf.kras.length > 0 && (
                    <button
                      onClick={() => removeKRA(idx, kidx)}
                      className="p-2 rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                      style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
              {!readOnly && (
                <button
                  onClick={() => addKRA(idx)}
                  className="text-sm flex items-center gap-1 mt-2 text-[#993300] font-semibold hover:underline"
                >
                  <Plus size={16} /> Add KRA
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      {!readOnly && csfs.length < 2 && (
        <div
          className="p-3 rounded-md bg-[#FEF3C7]"
          style={{ border: `1px solid rgba(245, 158, 11, 0.4)` }}
        >
          <p className="text-sm text-[#F59E0B] font-medium">
            ⚠️ Minimum 2 CSFs required. Add at least {2 - csfs.length} more.
          </p>
        </div>
      )}
      {!readOnly && (
        <button
          onClick={addCSF}
          className="w-full p-4 rounded-lg border-2 border-dashed hover:shadow-md flex items-center justify-center gap-2 font-semibold transition-all"
          style={{
            borderColor: "rgba(139, 105, 73, 0.4)",
            color: "#993300",
            backgroundColor: "#F9FAFB",
          }}
        >
          <Plus size={18} />
          Add Critical Success Factor
        </button>
      )}
      {csfs.length > 0 && (
        <div
          className="flex justify-end pt-4 border-t"
          style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
        >
          <div className="text-right">
            <p className="text-sm text-[#6B7280] font-medium">
              Total Weight:{" "}
              <span
                className={`font-bold text-base ${
                  totalWeight === 100
                    ? "text-green-600"
                    : totalWeight > 100
                      ? "text-red-600"
                      : "text-yellow-600"
                }`}
              >
                {totalWeight}%
              </span>
            </p>
            {weightError && !readOnly && (
              <p className="text-sm mt-1 text-[#F59E0B] font-medium">
                {weightError}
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
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isCSFValid, setIsCSFValid] = useState(true);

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

  // Initialize risks with at least one empty field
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

  const handleCSFUpdate = useCallback((csfs: CriticalSuccessFactor[]) => {
    setFormData((prev) => ({ ...prev, successFactors: csfs }));
  }, []);

  const handleCSFValidationChange = useCallback((isValid: boolean) => {
    setIsCSFValid(isValid);
  }, []);

  const handleTimelineStartDateChange = (value: string) => {
    if (
      value &&
      formData.timeline.endDate &&
      new Date(value) > new Date(formData.timeline.endDate)
    ) {
      toast.error("Start date cannot be after end date.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      timeline: { ...prev.timeline, startDate: value },
    }));
  };

  const handleTimelineEndDateChange = (value: string) => {
    if (
      value &&
      formData.timeline.startDate &&
      new Date(value) < new Date(formData.timeline.startDate)
    ) {
      toast.error("End date cannot be before start date.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      timeline: { ...prev.timeline, endDate: value },
    }));
  };

  // Initialize default CSFs if none exist
  useEffect(() => {
    if (formData.successFactors.length === 0 && !initialData) {
      const defaultCSFs: CriticalSuccessFactor[] = [
        {
          id: `csf-default-1-${Date.now()}`,
          csf: "",
          kras: [],
          weight: 0,
          startDate: "",
          deadline: "",
          budget: 0,
        },
        {
          id: `csf-default-2-${Date.now() + 1}`,
          csf: "",
          kras: [],
          weight: 0,
          startDate: "",
          deadline: "",
          budget: 0,
        },
      ];
      setFormData((prev) => ({ ...prev, successFactors: defaultCSFs }));
    }
  }, [initialData]);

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

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.aim.trim()) errors.aim = "Project aim is required";
    if (!formData.projectType) errors.projectType = "Project type is required";

    if (formData.timeline.startDate && formData.timeline.endDate) {
      if (
        new Date(formData.timeline.startDate) >
        new Date(formData.timeline.endDate)
      ) {
        errors.timeline = "Start date cannot be after end date";
      }
    }

    if (formData.rolesAndResponsibilities.length === 0) {
      errors.roles = "At least one role is required";
    }

    const validRisks = risks.filter((r) => r.trim());
    if (validRisks.length === 0) {
      errors.risks = "At least one risk or assumption is required";
    }

    if (formData.successFactors.length < 2) {
      errors.csfs = `At least 2 CSFs are required (currently ${formData.successFactors.length})`;
    }

    const totalWeight = formData.successFactors.reduce(
      (sum, csf) => sum + csf.weight,
      0,
    );
    if (totalWeight !== 100 && formData.successFactors.length > 0) {
      errors.weight = `Total CSF weight must be exactly 100% (currently ${totalWeight}%)`;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0 && isCSFValid;
  };

  const transformSuccessFactorsToCSFs = (
    successFactors: CriticalSuccessFactor[],
  ): CSF[] => {
    return successFactors.map((csf) => ({
      id: csf.id,
      objective: csf.csf,
      targetOutcome: csf.kras.map((kra) => kra.description).join(", "),
      weight: csf.weight,
      projectedTRL: 1,
      startDate: csf.startDate || null,
      endDate: csf.deadline || null,
      projectedBudget: csf.budget,
    }));
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      toast.error("Please fix the validation errors before submitting.");
      return;
    }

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
      csfs: transformSuccessFactorsToCSFs(formData.successFactors),
      approvalDate: new Date().toISOString(),
      stakeholders: [],
    };
    onSubmit(transformedData);
  };

  const displayProjectName =
    fetchedProjectName ||
    formData.projectName ||
    initialData?.projectName ||
    "";
  const displayIndustry =
    fetchedIndustry || formData.industry || initialData?.industry || "";

  if (!isLeader) {
    return (
      <div className="w-full">
        <div
          className="bg-white rounded-lg p-12 text-center shadow-sm"
          style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
        >
          <div
            className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#99330015]"
            style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
          >
            <Shield size={40} className="text-[#993300]" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-[#111827]">
            Access Denied
          </h3>
          <p className="text-base mb-6 text-[#4B5563]">
            Only project leaders can edit charters.
          </p>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 rounded-md text-sm font-semibold transition-all"
            style={{
              border: `1px solid rgba(139, 105, 73, 0.3)`,
              color: "#4B5563",
              backgroundColor: "white",
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="w-full px-6 py-6">
        <div className="space-y-6">
          {/* Validation Summary */}
          {Object.keys(formErrors).length > 0 && (
            <div
              className="bg-red-50 rounded-lg p-4 shadow-sm"
              style={{ border: `1px solid rgba(239, 68, 68, 0.3)` }}
            >
              <p className="text-base font-bold text-red-800 mb-2">
                Please fix the following:
              </p>
              <ul className="list-disc list-inside space-y-1">
                {Object.entries(formErrors).map(([key, error]) => (
                  <li key={key} className="text-sm text-red-700">
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Basic Information */}
          <div
            className="bg-white rounded-lg overflow-hidden shadow-sm"
            style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
          >
            <div
              className="px-6 py-4 border-b"
              style={{
                borderColor: "rgba(139, 105, 73, 0.15)",
                backgroundColor: "#F9FAFB",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-md bg-[#99330015]"
                  style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                >
                  <Briefcase size={20} style={{ color: "#993300" }} />
                </div>
                <h2 className="text-lg font-bold text-[#111827]">
                  Basic Information
                </h2>
              </div>
            </div>
            <div className="p-6 space-y-5">
              {/* Project Name - Left/Right */}
              <div className="flex flex-col md:flex-row md:items-center">
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <label className="block text-sm font-semibold text-[#4B5563]">
                    Project Name
                  </label>
                </div>
                <div className="md:w-3/4">
                  <div
                    className="w-full text-base p-3 rounded-md bg-[#F9FAFB] text-[#111827]"
                    style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                  >
                    {isLoadingMeta
                      ? "Loading..."
                      : displayProjectName || "Not set"}
                  </div>
                </div>
              </div>

              {/* Project Type & Industry - On same line */}
              <div className="flex flex-col md:flex-row md:items-start">
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <label className="block text-sm font-semibold text-[#4B5563]">
                    Project Details
                  </label>
                </div>
                <div className="md:w-3/4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <select
                        value={formData.projectType}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            projectType: e.target.value as ProjectType,
                          }))
                        }
                        className="w-full text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827]"
                        style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                      >
                        <option value="PRODUCT">Product Development</option>
                        <option value="SERVICE">Service Delivery</option>
                        <option value="RESEARCH_INNOVATION">
                          Research & Innovation
                        </option>
                      </select>
                    </div>
                    <div className="flex-1">
                      <div
                        className="w-full text-base p-3 rounded-md bg-[#F9FAFB] text-[#111827]"
                        style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                      >
                        {isLoadingMeta
                          ? "Loading..."
                          : displayIndustry || "Not set"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Aim - Left/Right */}
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <label className="block text-sm font-semibold text-[#4B5563] pt-2">
                    Project Aim *
                  </label>
                </div>
                <div className="md:w-3/4">
                  <textarea
                    value={formData.aim}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, aim: e.target.value }))
                    }
                    className={`w-full text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827] min-h-[100px]`}
                    style={{
                      border: formErrors.aim
                        ? `1px solid rgba(239, 68, 68, 0.5)`
                        : `1px solid rgba(139, 105, 73, 0.3)`,
                    }}
                    placeholder="Describe the project's main purpose and objectives..."
                  />
                  {formErrors.aim && (
                    <p className="text-sm text-red-500 mt-1">
                      {formErrors.aim}
                    </p>
                  )}
                </div>
              </div>

              {/* Mission & Vision - On same line */}
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <label className="block text-sm font-semibold text-[#4B5563] pt-2">
                    Mission & Vision
                  </label>
                </div>
                <div className="md:w-3/4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <textarea
                        value={formData.mission}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            mission: e.target.value,
                          }))
                        }
                        className="w-full text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827] min-h-[80px]"
                        style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                        placeholder="Mission"
                      />
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={formData.vision}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            vision: e.target.value,
                          }))
                        }
                        className="w-full text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827] min-h-[80px]"
                        style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                        placeholder="Vision"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Problem Identified - Left/Right */}
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <label className="block text-sm font-semibold text-[#4B5563] pt-2">
                    Problem Identified
                  </label>
                </div>
                <div className="md:w-3/4">
                  <textarea
                    value={formData.problemIdentified}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        problemIdentified: e.target.value,
                      }))
                    }
                    className="w-full text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827] min-h-[80px]"
                    style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                    placeholder="What problem does this project solve?"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Timeline - Start Date & End Date on same line */}
          <div
            className="bg-white rounded-lg overflow-hidden shadow-sm"
            style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
          >
            <div
              className="px-6 py-4 border-b"
              style={{
                borderColor: "rgba(139, 105, 73, 0.15)",
                backgroundColor: "#F9FAFB",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-md bg-[#99330015]"
                  style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                >
                  <Calendar size={20} style={{ color: "#993300" }} />
                </div>
                <h2 className="text-lg font-bold text-[#111827]">
                  Project Timeline
                </h2>
              </div>
            </div>
            <div className="p-6">
              <div className="flex flex-col md:flex-row md:items-center">
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <label className="block text-sm font-semibold text-[#4B5563]">
                    Timeline
                  </label>
                </div>
                <div className="md:w-3/4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="date"
                      value={formData.timeline.startDate}
                      onChange={(e) =>
                        handleTimelineStartDateChange(e.target.value)
                      }
                      className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827]"
                      style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                      placeholder="Start Date"
                    />
                    <span className="text-center text-[#6B7280] self-center hidden sm:block">
                      →
                    </span>
                    <input
                      type="date"
                      value={formData.timeline.endDate}
                      onChange={(e) =>
                        handleTimelineEndDateChange(e.target.value)
                      }
                      className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827]"
                      style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                      placeholder="End Date"
                    />
                  </div>
                </div>
              </div>
              {formErrors.timeline && (
                <p className="text-sm text-red-500 mt-2 md:ml-[25%]">
                  {formErrors.timeline}
                </p>
              )}
            </div>
          </div>

          {/* Roles & Responsibilities - Left/Right Layout with nested content */}
          <div
            className="bg-white rounded-lg overflow-hidden shadow-sm"
            style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
          >
            <div
              className="px-6 py-4 border-b"
              style={{
                borderColor: "rgba(139, 105, 73, 0.15)",
                backgroundColor: "#F9FAFB",
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="p-2 rounded-md bg-[#CC440015]"
                    style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                  >
                    <Users size={20} style={{ color: "#CC4400" }} />
                  </div>
                  <h2 className="text-lg font-bold text-[#111827]">
                    Roles & Responsibilities
                  </h2>
                </div>
                <span
                  className="text-sm px-3 py-1 rounded-full bg-[#E5E7EB] text-[#6B7280] font-semibold"
                  style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                >
                  {formData.rolesAndResponsibilities.length} Role
                  {formData.rolesAndResponsibilities.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <div className="p-6">
              {formErrors.roles && (
                <p className="text-sm text-red-500 mb-4">{formErrors.roles}</p>
              )}

              {/* Roles List */}
              <div className="space-y-4">
                {formData.rolesAndResponsibilities.map((role) => (
                  <div
                    key={role.id}
                    className="rounded-lg p-5 bg-[#F9FAFB]"
                    style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-md flex items-center justify-center bg-[#99330015]"
                          style={{
                            border: `1px solid rgba(139, 105, 73, 0.2)`,
                          }}
                        >
                          <UserCheck size={18} style={{ color: "#993300" }} />
                        </div>
                        <h3 className="text-lg font-bold text-[#111827]">
                          {role.role}
                        </h3>
                      </div>
                      <button
                        onClick={() => handleRemoveRole(role.id)}
                        className="p-1.5 rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                        style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {role.responsibilities?.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold mb-2 flex items-center gap-2 text-[#4B5563]">
                            <CheckSquare size={14} className="text-[#10B981]" />{" "}
                            Responsibilities
                          </p>
                          <ul className="space-y-1.5">
                            {role.responsibilities.map((resp, idx) => (
                              <li
                                key={idx}
                                className="text-base flex items-start gap-2 text-[#6B7280]"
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
                          <p className="text-sm font-semibold mb-2 flex items-center gap-2 text-[#4B5563]">
                            <Target size={14} className="text-[#CC4400]" />{" "}
                            Expectations
                          </p>
                          <ul className="space-y-1.5">
                            {role.expectations.map((exp, idx) => (
                              <li
                                key={idx}
                                className="text-base flex items-start gap-2 text-[#6B7280]"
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

              {/* Add New Role Form */}
              <div
                className="rounded-lg p-5 mt-4 bg-[#F9FAFB] border-2 border-dashed"
                style={{ borderColor: "rgba(139, 105, 73, 0.4)" }}
              >
                <p className="text-base font-bold mb-4 flex items-center gap-2 text-[#4B5563]">
                  <Plus size={16} style={{ color: "#993300" }} /> Add New Role
                </p>

                {/* Role Name - Left/Right */}
                <div className="flex flex-col md:flex-row md:items-center mb-4">
                  <div className="md:w-1/4 mb-2 md:mb-0">
                    <label className="block text-sm font-semibold text-[#4B5563]">
                      Role Name
                    </label>
                  </div>
                  <div className="md:w-3/4">
                    <input
                      type="text"
                      value={newRole.role}
                      onChange={(e) =>
                        setNewRole((prev) => ({
                          ...prev,
                          role: e.target.value,
                        }))
                      }
                      className="w-full md:w-1/2 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827]"
                      style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
                      placeholder="e.g., Project Manager"
                    />
                  </div>
                </div>

                {/* Responsibilities */}
                <div className="flex flex-col md:flex-row mb-4">
                  <div className="md:w-1/4 mb-2 md:mb-0">
                    <label className="block text-sm font-semibold text-[#4B5563]">
                      Responsibilities
                    </label>
                  </div>
                  <div className="md:w-3/4">
                    {newRole.responsibilities.map((resp, idx) => (
                      <div key={idx} className="flex items-center gap-2 mb-2">
                        <input
                          type="text"
                          value={resp}
                          onChange={(e) =>
                            handleUpdateResponsibility(idx, e.target.value)
                          }
                          className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827]"
                          style={{
                            border: `1px solid rgba(139, 105, 73, 0.3)`,
                          }}
                          placeholder={`Responsibility ${idx + 1}`}
                        />
                        {newRole.responsibilities.length > 1 && (
                          <button
                            onClick={() => handleRemoveResponsibility(idx)}
                            className="p-1.5 rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                            style={{
                              border: `1px solid rgba(139, 105, 73, 0.2)`,
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={handleAddResponsibility}
                      className="text-sm flex items-center gap-1 mt-2 text-[#993300] font-semibold hover:underline"
                    >
                      <Plus size={14} /> Add Responsibility
                    </button>
                  </div>
                </div>

                {/* Expectations */}
                <div className="flex flex-col md:flex-row mb-4">
                  <div className="md:w-1/4 mb-2 md:mb-0">
                    <label className="block text-sm font-semibold text-[#4B5563]">
                      Expectations
                    </label>
                  </div>
                  <div className="md:w-3/4">
                    {newRole.expectations.map((exp, idx) => (
                      <div key={idx} className="flex items-center gap-2 mb-2">
                        <input
                          type="text"
                          value={exp}
                          onChange={(e) =>
                            handleUpdateExpectation(idx, e.target.value)
                          }
                          className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827]"
                          style={{
                            border: `1px solid rgba(139, 105, 73, 0.3)`,
                          }}
                          placeholder={`Expectation ${idx + 1}`}
                        />
                        {newRole.expectations.length > 1 && (
                          <button
                            onClick={() => handleRemoveExpectation(idx)}
                            className="p-1.5 rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                            style={{
                              border: `1px solid rgba(139, 105, 73, 0.2)`,
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={handleAddExpectation}
                      className="text-sm flex items-center gap-1 mt-2 text-[#993300] font-semibold hover:underline"
                    >
                      <Plus size={14} /> Add Expectation
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddRole}
                  className="w-full px-4 py-3 rounded-md text-base font-semibold flex items-center justify-center gap-2 hover:shadow-md transition-all"
                  style={{
                    background: "linear-gradient(135deg, #993300, #CC4400)",
                    color: "white",
                  }}
                  disabled={!newRole.role}
                >
                  <Plus size={18} /> Add Role
                </button>
              </div>
            </div>
          </div>

          {/* Risks & Assumptions - Left/Right Layout */}
          <div
            className="bg-white rounded-lg overflow-hidden shadow-sm"
            style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
          >
            <div
              className="px-6 py-4 border-b"
              style={{
                borderColor: "rgba(139, 105, 73, 0.15)",
                backgroundColor: "#F9FAFB",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-md bg-[#F59E0B15]"
                  style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                >
                  <AlertTriangle size={20} style={{ color: "#F59E0B" }} />
                </div>
                <h2 className="text-lg font-bold text-[#111827]">
                  Risks & Assumptions
                </h2>
              </div>
            </div>
            <div className="p-6">
              {formErrors.risks && (
                <p className="text-sm text-red-500 mb-4">{formErrors.risks}</p>
              )}

              <div className="space-y-4">
                {risks.map((risk, index) => (
                  <div
                    key={index}
                    className="flex flex-col md:flex-row md:items-center gap-3"
                  >
                    <div className="md:w-1/4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#6B7280]">
                          Risk {index + 1}
                        </span>
                      </div>
                    </div>
                    <div className="md:w-3/4">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={risk}
                          onChange={(e) =>
                            handleUpdateRisk(index, e.target.value)
                          }
                          className="flex-1 text-base p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[#993300] bg-white text-[#111827]"
                          style={{
                            border: `1px solid rgba(139, 105, 73, 0.3)`,
                          }}
                          placeholder="Describe a risk or assumption..."
                        />
                        {risks.length > 1 && (
                          <button
                            onClick={() => handleRemoveRisk(index)}
                            className="p-1.5 rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                            style={{
                              border: `1px solid rgba(139, 105, 73, 0.2)`,
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add Risk Button */}
                <div className="flex flex-col md:flex-row md:items-start">
                  <div className="md:w-1/4 mb-2 md:mb-0"></div>
                  <div className="md:w-3/4">
                    <button
                      onClick={handleAddRisk}
                      className="text-sm flex items-center gap-2 text-[#993300] font-semibold hover:underline"
                    >
                      <Plus size={16} /> Add Risk or Assumption
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CSFs Section */}
          <div
            className="bg-white rounded-lg overflow-hidden shadow-sm"
            style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
          >
            <div
              className="px-6 py-4 border-b"
              style={{
                borderColor: "rgba(139, 105, 73, 0.15)",
                backgroundColor: "#F9FAFB",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-md bg-[#99330015]"
                  style={{ border: `1px solid rgba(139, 105, 73, 0.2)` }}
                >
                  <TrendingUp size={20} style={{ color: "#993300" }} />
                </div>
                <h2 className="text-lg font-bold text-[#111827]">
                  Critical Success Factors
                </h2>
              </div>
            </div>
            <div className="p-6">
              {formErrors.csfs && (
                <div
                  className="p-3 mb-4 rounded-md bg-[#FEF3C7]"
                  style={{ border: `1px solid rgba(245, 158, 11, 0.4)` }}
                >
                  <p className="text-sm text-[#F59E0B] font-medium">
                    {formErrors.csfs}
                  </p>
                </div>
              )}
              {formErrors.weight && (
                <div
                  className="p-3 mb-4 rounded-md bg-[#FEE2E2]"
                  style={{ border: `1px solid rgba(239, 68, 68, 0.4)` }}
                >
                  <p className="text-sm text-[#EF4444] font-medium">
                    {formErrors.weight}
                  </p>
                </div>
              )}
              <CSFTable
                successFactors={formData.successFactors}
                readOnly={false}
                onUpdate={handleCSFUpdate}
                onValidationChange={handleCSFValidationChange}
              />
            </div>
          </div>

          {/* Action Buttons at Bottom */}
          <div
            className="flex items-center justify-end gap-4 pt-4 border-t"
            style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
          >
            <button
              onClick={onCancel}
              className="px-6 py-3 rounded-md text-base font-semibold transition-all"
              style={{
                border: `1px solid rgba(139, 105, 73, 0.3)`,
                color: "#4B5563",
                backgroundColor: "white",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-8 py-3 rounded-md text-base font-semibold flex items-center gap-2 hover:shadow-md transition-all"
              style={{
                background: "linear-gradient(135deg, #993300, #CC4400)",
                color: "white",
              }}
            >
              <Save size={18} />
              {isCreatingNewVersion ? "Create Version" : "Save Charter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
