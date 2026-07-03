// @/pages/ProjectLeader/ProjectCharter/charterEditMode.tsx

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "react-hot-toast";
import {
  Plus,
  Trash2,
  Save,
  Shield,
  Target,
  Calendar,
  Users,
  ArrowLeft,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CharterVersion,
  UserRole,
  ProjectType,
  CriticalSuccessFactor,
  KRA,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { getProjectmeta } from "@/services/pis.service";
import {
  MaskedDateInput,
} from "@/components/MaskedDateInput";

const createEmptyKRA = (): KRA => ({
  id: `kra-${Date.now()}-${Math.random()}`,
  title: "",
  description: "",
  weight: 0,
  subKras: [],
});

const sanitizeKRA = (kra: any): KRA => {
  return {
    id: kra.id || `kra-${Date.now()}-${Math.random()}`,
    title: kra.title || "",
    description: kra.description || "",
    weight: Number(kra.weight) || 0,
    displayOrder: kra.displayOrder || 1,
    subKras: Array.isArray(kra.subKras)
      ? kra.subKras.map((sub: any) => sanitizeKRA(sub))
      : [],
  };
};

/* ─────────────────────────────────────────────
   Recursive KRA Editor Component
   ───────────────────────────────────────────── */

const KRAEditorNode: React.FC<{
  kra: KRA;
  level: number;
  readOnly: boolean;
  onUpdate: (updatedKra: KRA) => void;
  onDelete: () => void;
}> = ({ kra, level, readOnly, onUpdate, onDelete }) => {
  const handleFieldChange = (field: keyof KRA, value: any) => {
    onUpdate({ ...kra, [field]: value });
  };

  const handleSubKRAUpdate = (subIdx: number, updatedSub: KRA) => {
    const updatedSubKras = [...(kra.subKras || [])];
    updatedSubKras[subIdx] = updatedSub;
    handleFieldChange("subKras", updatedSubKras);
  };

  const handleAddSubKRA = () => {
    const newSub = createEmptyKRA();
    handleFieldChange("subKras", [...(kra.subKras || []), newSub]);
  };

  const handleRemoveSubKRA = (subIdx: number) => {
    const updatedSubKras = (kra.subKras || []).filter((_, idx) => idx !== subIdx);
    handleFieldChange("subKras", updatedSubKras);
  };

  const indentationStyle = {
    marginLeft: level > 0 ? `${Math.min(level * 16, 48)}px` : "0px",
    borderLeft: level > 0 ? "2px dashed #B8A790" : "none",
    paddingLeft: level > 0 ? "12px" : "0px",
  };

  return (
    <div style={indentationStyle} className="space-y-2 mt-2">
      <div className="flex flex-col sm:flex-row gap-2.5 p-3 rounded-lg border border-gray-200 bg-gray-50/50 shadow-sm relative group">
        
        {/* Level Indicator */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
            {level === 0 ? "KRA" : level === 1 ? "Sub-KRA" : `Sub-Sub-KRA (${level})`}
          </span>
        </div>

        {/* Title Input */}
        <div className="flex-1 min-w-[120px]">
          <label className="block text-[8px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Title</label>
          <input
            type="text"
            value={kra.title || ""}
            onChange={(e) => handleFieldChange("title", e.target.value)}
            disabled={readOnly}
            className="w-full text-xs p-1.5 rounded-md border border-[#B8A790] focus:ring-1 focus:ring-[#2D6A4F]/30 bg-white"
            placeholder="KRA Title..."
          />
        </div>

        {/* Description Input */}
        <div className="flex-[2] min-w-[160px]">
          <label className="block text-[8px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Description</label>
          <input
            type="text"
            value={kra.description || ""}
            onChange={(e) => handleFieldChange("description", e.target.value)}
            disabled={readOnly}
            className="w-full text-xs p-1.5 rounded-md border border-[#B8A790] focus:ring-1 focus:ring-[#2D6A4F]/30 bg-white"
            placeholder="Description..."
          />
        </div>

        {/* Weight Input */}
        <div className="w-20">
          <label className="block text-[8px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Weight (%)</label>
          <input
            type="text"
            value={kra.weight || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              handleFieldChange("weight", parseInt(val) || 0);
            }}
            disabled={readOnly}
            className="w-full text-xs p-1.5 rounded-md border border-[#B8A790] focus:ring-1 focus:ring-[#2D6A4F]/30 bg-white"
            placeholder="0"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-end gap-1 pb-0.5">
          {!readOnly && (
            <button
              onClick={handleAddSubKRA}
              title="Add nested Sub-KRA"
              className="p-1 rounded-md text-[#2D6A4F] hover:bg-emerald-50 transition-colors"
            >
              <Plus size={14} />
            </button>
          )}
          {!readOnly && (
            <button
              onClick={onDelete}
              title="Remove this KRA"
              className="p-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Render children recursively */}
      {kra.subKras && kra.subKras.length > 0 && (
        <div className="space-y-1">
          {kra.subKras.map((subKra, idx) => (
            <KRAEditorNode
              key={subKra.id || idx}
              kra={subKra}
              level={level + 1}
              readOnly={readOnly}
              onUpdate={(updatedSub) => handleSubKRAUpdate(idx, updatedSub)}
              onDelete={() => handleRemoveSubKRA(idx)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   CSF Table Component (Internal)
   ───────────────────────────────────────────── */

const CSFTable: React.FC<{
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
  onValidationChange?: (isValid: boolean) => void;
}> = ({ successFactors, readOnly = false, onUpdate, onValidationChange }) => {
  const [csfs, setCsfs] = useState<CriticalSuccessFactor[]>([]);
  const [weightError, setWeightError] = useState<string>("");

  useEffect(() => {
    // Only sanitize and sync successFactors on initial load when local state is empty
    if (csfs.length === 0 && successFactors.length > 0) {
      const sanitized = successFactors.map(s => {
        const kras = s.kras && s.kras.length > 0
          ? s.kras.map(k => sanitizeKRA(k))
          : [createEmptyKRA()];

        return {
          ...s,
          kras,
          startDate: s.startDate || "",
          deadline: s.deadline || "",
        };
      });
      setCsfs(sanitized);
    }
  }, [successFactors, csfs.length]);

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
        kras: [createEmptyKRA()],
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
      if (value && updated[index].deadline) {
        if (new Date(value) > new Date(updated[index].deadline)) {
          toast.error("Start date cannot be after deadline.");
          updated[index][field] = "";
          setCsfs(updated);
          return;
        }
      }
    }
    if (field === "deadline" && updated[index].startDate) {
      if (value && updated[index].startDate) {
        if (new Date(value) < new Date(updated[index].startDate)) {
          toast.error("Deadline cannot be before start date.");
          updated[index][field] = "";
          setCsfs(updated);
          return;
        }
      }
    }

    setCsfs(updated);
  };

  const handleKRAUpdate = (csfIndex: number, kraIndex: number, updatedKra: KRA) => {
    const updated = [...csfs];
    updated[csfIndex].kras[kraIndex] = updatedKra;
    setCsfs(updated);
  };

  const addKRA = (csfIndex: number) => {
    const updated = [...csfs];
    updated[csfIndex].kras.push(createEmptyKRA());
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
      {csfs.map((csf, idx) => {
        return (
          <motion.div
            key={csf.id}
            layout
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
            className="rounded-xl overflow-hidden"
            style={{
              border: "1px solid #B8A790",
              background: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            {/* CSF Header - always visible */}
            <div className="p-4">
              <div className="flex items-start gap-3">
                {/* Weight indicator */}
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: `linear-gradient(135deg, rgba(45, 106, 79, 0.08), rgba(45, 106, 79, 0.03))`,
                    border: `1.5px solid #B8A790`,
                  }}
                >
                  <span className="text-xs font-black text-[#2D6A4F]">
                    {csf.weight}%
                  </span>
                </div>

                {/* CSF Name input */}
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Critical Success Factor *
                  </label>
                  <input
                    type="text"
                    value={csf.csf}
                    onChange={(e) => updateCSF(idx, "csf", e.target.value)}
                    disabled={readOnly}
                    className="w-full text-sm font-semibold p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 transition-shadow bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder="Enter Critical Success Factor..."
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 mt-6">
                  {!readOnly && (
                    <button
                      onClick={() => removeCSF(idx)}
                      className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Expanded details - always visible */}
            <div
              className="px-4 pb-4 pt-2 space-y-4"
              style={{
                borderTop: "1px solid #B8A790",
              }}
            >
              {/* Weight + Budget row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Weight (%) *
                  </label>
                  <input
                    type="text"
                    value={csf.weight || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      let newWeight = parseInt(val) || 0;
                      if (newWeight > 100) newWeight = 100;
                      updateCSF(idx, "weight", newWeight);
                    }}
                    disabled={readOnly}
                    className="w-full text-sm p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 transition-shadow bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Budget (INR)
                  </label>
                  <input
                    type="text"
                    value={csf.budget || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      updateCSF(idx, "budget", parseInt(val) || 0);
                    }}
                    disabled={readOnly}
                    className="w-full text-sm p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 transition-shadow bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Timeline row */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Timeline
                </label>
                <div className="flex items-center gap-2">
                  <MaskedDateInput
                    value={csf.startDate || ""}
                    onChange={(val) => updateCSF(idx, "startDate", val)}
                    disabled={readOnly}
                    className="flex-1 text-sm p-2.5 rounded-lg focus:ring-2 focus:ring-[#2D6A4F]/30 bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                  />
                  <span className="text-gray-400 text-sm font-bold">
                    →
                  </span>
                  <MaskedDateInput
                    value={csf.deadline || ""}
                    onChange={(val) => updateCSF(idx, "deadline", val)}
                    disabled={readOnly}
                    className="flex-1 text-sm p-2.5 rounded-lg focus:ring-2 focus:ring-[#2D6A4F]/30 bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                  />
                </div>
              </div>

              {/* KRAs */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Key Result Areas (KRAs)
                </label>
                <div className="space-y-3">
                  {csf.kras.map((kra, kidx) => (
                    <KRAEditorNode
                      key={kra.id || kidx}
                      kra={kra}
                      level={0}
                      readOnly={readOnly}
                      onUpdate={(updatedKra) => handleKRAUpdate(idx, kidx, updatedKra)}
                      onDelete={() => removeKRA(idx, kidx)}
                    />
                  ))}
                  {!readOnly && (
                    <button
                      onClick={() => addKRA(idx)}
                      className="text-xs flex items-center gap-1 mt-1 text-[#2D6A4F] font-bold hover:text-[#1B4332] transition-colors"
                    >
                      <Plus size={14} /> Add KRA
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Min CSF warning */}
      {!readOnly && csfs.length < 2 && (
        <div
          className="p-3 rounded-xl"
          style={{
            background: "linear-gradient(135deg, #FFFBEB, #FFF8E1)",
            border: "1px solid rgba(245, 158, 11, 0.25)",
          }}
        >
          <p className="text-xs text-amber-600 font-semibold">
            ⚠️ Minimum 2 CSFs required. Add at least{" "}
            {2 - csfs.length} more.
          </p>
        </div>
      )}

      {/* Add CSF button */}
      {!readOnly && (
        <button
          onClick={addCSF}
          className="w-full p-4 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 font-bold text-sm transition-all hover:shadow-sm"
          style={{
            borderColor: "#B8A790",
            color: "#2D6A4F",
            backgroundColor: "#FFFFFF",
          }}
        >
          <Plus size={16} />
          Add Critical Success Factor
        </button>
      )}

      {/* Total weight summary */}
      {csfs.length > 0 && (
        <div
          className="flex justify-end pt-3"
          style={{ borderTop: "1px solid #B8A790" }}
        >
          <div className="text-right">
            <p className="text-xs text-gray-500 font-medium">
              Total Weight:{" "}
              <span
                className={`font-black text-base ${
                  totalWeight === 100
                    ? "text-emerald-600"
                    : totalWeight > 100
                      ? "text-red-500"
                      : "text-amber-500"
                }`}
              >
                {totalWeight}%
              </span>
            </p>
            {weightError && !readOnly && (
              <p className="text-[11px] mt-1 text-amber-500 font-medium">
                {weightError}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ═════════════════════════════════════════════
   CharterEditMode – main edit form
   ═════════════════════════════════════════════ */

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
  const [fetchedNicCode, setFetchedNicCode] = useState("");
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(1);

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};
    
    if (step === 1) {
      if (!formData.aim.trim()) errors.aim = "Project aim is required";
      if (!formData.projectType) errors.projectType = "Project type is required";
    }
    
    if (step === 2) {
      if (formData.timeline.startDate && formData.timeline.endDate) {
        if (new Date(formData.timeline.startDate) > new Date(formData.timeline.endDate)) {
          errors.timeline = "Start date cannot be after end date";
        }
      } else {
        errors.timeline = "Please enter valid dates in dd-mm-yyyy format";
      }
    }
    
    if (step === 3) {
      if (formData.rolesAndResponsibilities.length === 0) {
        errors.roles = "At least one role is required";
      }
      const validRisks = risks.filter((r) => r.trim());
      if (validRisks.length === 0) {
        errors.risks = "At least one risk or assumption is required";
      }
    }
    
    if (step === 4) {
      if (formData.successFactors.length === 0) {
        errors.csfs = "At least one success factor is required";
      }
      const totalWeight = formData.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
      if (totalWeight !== 100 && formData.successFactors.length > 0) {
        errors.weight = `Total weight (${totalWeight}%) must sum to exactly 100%.`;
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const [formData, setFormData] = useState({
    projectName: initialData?.projectName || "",
    projectType: initialData?.projectType || ("PRODUCT" as ProjectType),
    industry: initialData?.industry || "",
    nicCode: initialData?.nicCode || "",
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

  const handleCSFValidationChange = useCallback((_isValid: boolean) => {
    // Unused state, left empty to satisfy callback signature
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
          const nested = metaData.data || metaData;
          const projectNameValue = nested.projectName || nested.projectTitle || nested.name || "";
          const industryValue = nested.industry || nested.sector || "";
          const nicCodeValue = nested.nicCode || nested.niccode || "";
          setFetchedProjectName(projectNameValue);
          setFetchedIndustry(industryValue);
          setFetchedNicCode(nicCodeValue);
          setFormData((prev) => ({
            ...prev,
            projectName: prev.projectName || projectNameValue,
            industry: prev.industry || industryValue,
            nicCode: prev.nicCode || nicCodeValue,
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



  const transformKRAFrontendToDb = (kra: KRA, order = 1): any => {
    return {
      title: kra.title || "",
      description: kra.description || "",
      weight: Number(kra.weight) || 0,
      displayOrder: kra.displayOrder || order,
      subKras: Array.isArray(kra.subKras)
        ? kra.subKras.map((sub, idx) => transformKRAFrontendToDb(sub, idx + 1))
        : [],
    };
  };

  const transformSuccessFactorsToCSFs = (
    successFactors: CriticalSuccessFactor[],
  ): any[] => {
    return successFactors.map((csf) => ({
      id: csf.id,
      objective: csf.csf,
      targetOutcome: csf.kras.map((kra) => kra.description || kra.title || "").filter(Boolean).join(", "),
      weight: csf.weight,
      trl: csf.trl || 1,
      startDate: csf.startDate || null,
      endDate: csf.deadline || null,
      budget: csf.budget,
      kras: csf.kras.map((kra, idx) => transformKRAFrontendToDb(kra, idx + 1)),
    }));
  };

  const handleSubmit = () => {
    let allValid = true;
    for (let s = 1; s <= 4; s++) {
      if (!validateStep(s)) {
        allValid = false;
        setCurrentStep(s);
        toast.error(`Please fix validation errors in Stage ${s}`);
        break;
      }
    }

    if (!allValid) return;

    const transformedData: Partial<CharterVersion> = {
      projectName: fetchedProjectName || formData.projectName,
      projectType: formData.projectType,
      industry: fetchedIndustry || formData.industry,
      nicCode: fetchedNicCode || formData.nicCode,
      projectAim: formData.aim,
      mission: formData.mission,
      vision: formData.vision,
      problemIdentified: formData.problemIdentified,
      projectstart: formatDateForBackend(formData.timeline.startDate),
      projectend: formatDateForBackend(formData.timeline.endDate),
      rolesAndResponsibilities: formData.rolesAndResponsibilities,
      risksAndAssumptions: risks.filter((r) => r.trim()).join("\n") || null,
      successFactors: formData.successFactors,
      csfs: transformSuccessFactorsToCSFs(formData.successFactors),
      approvalDate: new Date().toISOString(),
      stakeholders: [],
    };
    onSubmit(transformedData);
  };

  const completionPct = useMemo(() => {
    let filledCount = 0;
    const totalFields = 10;

    if (formData.aim?.trim()) filledCount++;
    if (formData.projectType) filledCount++;
    if (formData.mission?.trim()) filledCount++;
    if (formData.vision?.trim()) filledCount++;
    if (formData.problemIdentified?.trim()) filledCount++;
    if (formData.timeline?.startDate?.length === 10) filledCount++;
    if (formData.timeline?.endDate?.length === 10) filledCount++;
    if (formData.rolesAndResponsibilities?.length > 0) filledCount++;
    const hasValidRisk = risks.some((r) => r.trim());
    if (hasValidRisk) filledCount++;
    if (formData.successFactors?.length > 0) filledCount++;

    return Math.round((filledCount / totalFields) * 100);
  }, [formData, risks]);

  const displayProjectName =
    fetchedProjectName ||
    formData.projectName ||
    initialData?.projectName ||
    "";
  const displayIndustry =
    fetchedIndustry || formData.industry || initialData?.industry || "";
  const displayNicCode =
    fetchedNicCode || formData.nicCode || initialData?.nicCode || "";

  /* ── Access denied view ──────────────── */

  if (!isLeader) {
    return (
      <div className="w-full">
        <div
          className="bg-white rounded-2xl p-12 text-center"
          style={{
            border: "1px solid #B8A790",
            boxShadow: "0 4px 24px rgba(45, 106, 79, 0.05)",
          }}
        >
          <div
            className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(45, 106, 79, 0.08), rgba(45, 106, 79, 0.03))",
              border: "1px solid rgba(45, 106, 79, 0.15)",
            }}
          >
            <Shield size={36} className="text-[#2D6A4F]" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">
            Access Denied
          </h3>
          <p className="text-sm mb-6 text-gray-500 font-medium">
            Only project leaders can edit charters.
          </p>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  /* ── Reusable input styles ───────────── */

  const inputCls =
    "w-full text-xs py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 transition-shadow bg-white text-gray-800";
  const inputStyle = {
    border: "1px solid #B8A790",
  };
  const inputStyleError = {
    border: "1px solid rgba(239, 68, 68, 0.4)",
  };
  const readonlyStyle = {
    border: "1px solid #B8A790",
    backgroundColor: "#F9FAFB",
    padding: "8px 12px",
  };
  const labelCls =
    "block text-[9px] font-bold uppercase tracking-wider text-gray-400 mb-1";

  /* ═══════════════════════════════════════
     STEP CONFIGURATION
     ═══════════════════════════════════════ */

  const steps = [
    {
      label: "Scope & Objectives",
      icon: Target,
      description: "Define the project aim, problem statement, mission and vision.",
    },
    {
      label: "Project Timeline",
      icon: Calendar,
      description: "Set the project start and end dates.",
    },
    {
      label: "Stakeholders & Risk Register",
      icon: Users,
      description: "Assign roles, responsibilities and document risks.",
    },
    {
      label: "Success Metrics & KPIs",
      icon: Trophy,
      description: "Define Critical Success Factors and Key Result Areas.",
    },
  ];

  /* ═══════════════════════════════════════
     RENDER
     ═══════════════════════════════════════ */

  return (
    <div className="w-full lg:h-[calc(100vh-112px)] flex flex-col lg:flex-row gap-0 rounded-3xl border border-[#B8A790] overflow-hidden bg-[#BFB09C] shadow-xl">

      {/* ═══════ LEFT PANEL — Vertical Stepper ═══════ */}
      <div
        className="w-full lg:w-[350px] xl:w-[380px] flex-shrink-0 border-r border-[#B8A790] h-full flex flex-col"
        style={{
          background: "linear-gradient(180deg, #BFB09C 0%, #B0A18E 100%)",
        }}
      >
        <div className="p-5 lg:p-6 flex-1 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Header */}
            <div className="mb-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#1B4332] mb-1">
                Project Charter
              </h3>
              <p className="text-[11px] text-[#1B4332]/60 font-semibold leading-relaxed">
                Complete each section to build your charter document.
              </p>
            </div>

            {/* Progress bar */}
            <div className="mb-7">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B4332]/60">
                  Progress
                </span>
                <span className="text-[10px] font-black text-[#2D6A4F]">
                  {completionPct}%
                </span>
              </div>
              <div className="w-full bg-[#A39480] h-2 rounded-full overflow-hidden border border-[#B8A790]">
                <motion.div
                  className="bg-[#2D6A4F] h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Vertical step list */}
            <div className="space-y-6 relative">
              {/* Continuous connector line */}
              {steps.length > 1 && (
                <div
                  className="absolute left-[38px] top-[42px] bottom-[42px] w-[2px] pointer-events-none z-0"
                  style={{
                    backgroundColor: "#1B4332",
                    opacity: 0.25,
                  }}
                />
              )}

              {steps.map((step, idx) => {
                const stepNum = idx + 1;
                const isActive = currentStep === stepNum;
                const isComplete = currentStep > stepNum;
                const StepIcon = step.icon;

                return (
                  <div key={stepNum} className="relative z-10">
                    <motion.button
                      type="button"
                      onClick={() => {
                        // Allow clicking completed steps or current step
                        let canNavigate = true;
                        for (let s = 1; s < stepNum; s++) {
                          if (!validateStep(s)) {
                            canNavigate = false;
                            break;
                          }
                        }
                        if (canNavigate) setCurrentStep(stepNum);
                      }}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full flex items-start gap-4 py-5 px-4 rounded-xl text-left transition-all duration-200 shadow-sm relative z-10 ${
                        isActive
                          ? "bg-[#E2ECE9] border border-[#2D6A4F]/40"
                          : "bg-white border border-[#B8A790]/35 hover:bg-gray-50"
                      }`}
                    >
                      {/* Step circle */}
                      <div
                        className={`w-[44px] h-[44px] rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-sm ${
                          isActive
                            ? "bg-[#1B4332] text-white ring-2 ring-[#2D6A4F]/30"
                            : isComplete
                            ? "bg-[#2D6A4F] text-white"
                            : "bg-[#DFD4C4] text-[#1B4332]/40 border border-[#B8A790]"
                        }`}
                      >
                        {isComplete ? (
                          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                            <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          <StepIcon size={18} className={isActive ? "animate-pulse" : ""} />
                        )}
                      </div>

                      {/* Step text */}
                      <div className="flex-1 min-w-0 pt-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider ${
                              isActive
                                ? "text-[#1B4332]"
                                : isComplete
                                ? "text-[#2D6A4F]"
                                : "text-[#1B4332]/45"
                            }`}
                          >
                            Step {stepNum}
                          </span>
                          {isComplete && (
                            <span className="text-[8px] font-bold uppercase tracking-wider text-[#2D6A4F] bg-[#2D6A4F]/10 px-1.5 py-0.5 rounded-full">
                              Done
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm font-black mt-0.5 leading-snug ${
                            isActive ? "text-[#1B4332]" : isComplete ? "text-[#2D6A4F]/80" : "text-[#1B4332]/40"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════ RIGHT PANEL — Form Content ═══════ */}
      <div className="flex-1 min-w-0 flex flex-col" style={{ background: "#F5F0E9" }}>
        {/* Step Header Bar */}
        <div
          className="px-6 py-4 border-b border-[#B8A790]/35 flex items-center justify-between"
          style={{ background: "linear-gradient(135deg, rgba(45,106,79,0.06), rgba(45,106,79,0.02))" }}
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#2D6A4F]">
              Step {currentStep} of 4
            </p>
            <h2 className="text-base font-black text-[#1B4332] mt-0.5">
              {steps[currentStep - 1].label}
            </h2>
          </div>
        </div>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-4">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-4 max-w-3xl"
              >
                {/* Project Name (readonly) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-center">
                  <label className={labelCls}>Project Name</label>
                  <div className="md:col-span-3">
                    <div
                      className="w-full text-xs py-2 px-3 rounded-xl text-gray-700 font-medium"
                      style={readonlyStyle}
                    >
                      {isLoadingMeta
                        ? "Loading..."
                        : displayProjectName || "Not set"}
                    </div>
                  </div>
                </div>

                {/* Project Type & Industry */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>Project Details</label>
                  <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-[9px] font-bold text-gray-400 block mb-1">PROJECT TYPE</span>
                      <select
                        value={formData.projectType}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            projectType: e.target.value as ProjectType,
                          }))
                        }
                        className={inputCls}
                        style={inputStyle}
                      >
                        <option value="PRODUCT">Product Development</option>
                        <option value="SERVICE">Service Delivery</option>
                        <option value="RESEARCH_INNOVATION">
                          Research & Innovation
                        </option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-gray-400 block mb-1">NIC CODE</span>
                      <div
                        className="w-full text-xs py-2 px-3 rounded-xl text-gray-700 font-medium"
                        style={readonlyStyle}
                      >
                        {isLoadingMeta
                          ? "Loading..."
                          : displayNicCode || "Not set"}
                      </div>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-gray-400 block mb-1">INDUSTRY NAME</span>
                      <div
                        className="w-full text-xs py-2 px-3 rounded-xl text-gray-700 font-medium"
                        style={readonlyStyle}
                      >
                        {isLoadingMeta
                          ? "Loading..."
                          : displayIndustry || "Not set"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Project Aim */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>Project Aim *</label>
                  <div className="md:col-span-3">
                    <textarea
                      value={formData.aim}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          aim: e.target.value,
                        }))
                      }
                      className={`${inputCls} h-[88px] min-h-[88px] resize-none`}
                      style={formErrors.aim ? inputStyleError : inputStyle}
                      placeholder="Describe the project's main purpose and objectives..."
                    />
                    {formErrors.aim && (
                      <p className="text-[11px] text-red-500 mt-1 font-medium">
                        {formErrors.aim}
                      </p>
                    )}
                  </div>
                </div>

                {/* Mission & Vision */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>Mission & Vision</label>
                  <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      value={formData.mission}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          mission: e.target.value,
                        }))
                      }
                      className={`${inputCls} h-[76px] min-h-[76px] resize-none`}
                      style={inputStyle}
                      placeholder="Mission Statement"
                    />
                    <textarea
                      value={formData.vision}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          vision: e.target.value,
                        }))
                      }
                      className={`${inputCls} h-[76px] min-h-[76px] resize-none`}
                      style={inputStyle}
                      placeholder="Vision Statement"
                    />
                  </div>
                </div>

                {/* Problem Identified */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>
                    Problem Statement
                  </label>
                  <div className="md:col-span-3">
                    <textarea
                      value={formData.problemIdentified}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          problemIdentified: e.target.value,
                        }))
                      }
                      className={`${inputCls} h-[76px] min-h-[76px] resize-none`}
                      style={inputStyle}
                      placeholder="What problem does this project solve?"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-8 max-w-3xl"
              >
                {/* Commencement Card */}
                <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-4">
                  <div>
                    <h4 className="text-sm font-black text-[#1B4332] leading-relaxed">
                      When will your project officially begin? Specify the target launch date for when the core team and operations officially start.
                    </h4>
                  </div>
                  <div>
                    <label className={labelCls}>Start Date *</label>
                    <MaskedDateInput
                      value={formData.timeline.startDate}
                      onChange={handleTimelineStartDateChange}
                      className={inputCls}
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Victory Completion Card */}
                <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-4">
                  <div>
                    <h4 className="text-sm font-black text-[#1B4332] leading-relaxed">
                      When do you plan to conclude all deliverables? Specify the target completion deadline for closing deliverables and milestones.
                    </h4>
                  </div>
                  <div>
                    <label className={labelCls}>End Date *</label>
                    <MaskedDateInput
                      value={formData.timeline.endDate}
                      onChange={handleTimelineEndDateChange}
                      className={inputCls}
                      style={inputStyle}
                    />
                  </div>
                </div>

                {formErrors.timeline && (
                  <p className="text-xs text-red-500 mt-2 font-medium bg-red-50 border border-red-200 rounded-xl p-3">
                    {formErrors.timeline}
                  </p>
                )}
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 max-w-3xl"
              >
                {/* Roles & Responsibilities */}
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332] mb-3 flex items-center gap-1.5">
                    Roles & Responsibilities
                  </h3>

                  {formErrors.roles && (
                    <p className="text-[11px] text-red-500 mb-4 font-medium">
                      {formErrors.roles}
                    </p>
                  )}

                  {/* Existing roles list */}
                  <div className="space-y-2 mb-3">
                    {formData.rolesAndResponsibilities.map((role) => (
                      <div
                        key={role.id}
                        className="p-2.5 rounded-xl border border-[#B8A790]/30 bg-white/50 flex items-start justify-between gap-4 shadow-sm"
                      >
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-gray-800">
                            {role.role}
                          </h4>
                          {role.responsibilities.length > 0 && (
                            <div className="mt-1.5">
                              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">
                                Responsibilities
                              </span>
                              <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                                {role.responsibilities.map((resp, i) => (
                                  <li
                                    key={i}
                                    className="text-[11px] text-gray-600 font-medium"
                                  >
                                    {resp}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {role.expectations.length > 0 && (
                            <div className="mt-1.5">
                              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">
                                Expectations
                              </span>
                              <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                                {role.expectations.map((exp, i) => (
                                  <li
                                    key={i}
                                    className="text-[11px] text-gray-600 font-medium"
                                  >
                                    {exp}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRole(role.id)}
                          className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Form to add a new role */}
                  <div className="p-3 rounded-xl border border-dashed border-[#B8A790] bg-[#DFD4C4]/20 space-y-3">
                    <h4 className="text-xs font-bold text-[#1B4332] uppercase tracking-wider">
                      Add New Role
                    </h4>

                    {/* Role Title */}
                    <div>
                      <label className={labelCls}>Role Name *</label>
                      <input
                        type="text"
                        value={newRole.role}
                        onChange={(e) =>
                          setNewRole((prev) => ({ ...prev, role: e.target.value }))
                        }
                        className={inputCls}
                        style={inputStyle}
                        placeholder="e.g. Lead Developer, Product Designer"
                      />
                    </div>

                    {/* Responsibilities */}
                    <div>
                      <label className={labelCls}>Responsibilities</label>
                      {newRole.responsibilities.map((resp, idx) => (
                        <div key={idx} className="flex items-center gap-2 mb-1.5">
                          <input
                            type="text"
                            value={resp}
                            onChange={(e) =>
                              handleUpdateResponsibility(idx, e.target.value)
                            }
                            className={`flex-1 ${inputCls}`}
                            style={inputStyle}
                            placeholder={`Responsibility ${idx + 1}`}
                          />
                          {newRole.responsibilities.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveResponsibility(idx)}
                              className="p-1 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={handleAddResponsibility}
                        className="text-[10px] flex items-center gap-1 mt-1 text-[#2D6A4F] font-bold hover:text-[#1B4332] transition-colors"
                      >
                        <Plus size={11} /> Add Responsibility
                      </button>
                    </div>

                    {/* Expectations */}
                    <div className="mb-3">
                      <label className={labelCls}>Expectations</label>
                      {newRole.expectations.map((exp, idx) => (
                        <div key={idx} className="flex items-center gap-2 mb-1.5">
                          <input
                            type="text"
                            value={exp}
                            onChange={(e) =>
                              handleUpdateExpectation(idx, e.target.value)
                            }
                            className={`flex-1 ${inputCls}`}
                            style={inputStyle}
                            placeholder={`Expectation ${idx + 1}`}
                          />
                          {newRole.expectations.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveExpectation(idx)}
                              className="p-1 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={handleAddExpectation}
                        className="text-[10px] flex items-center gap-1 mt-1 text-[#2D6A4F] font-bold hover:text-[#1B4332] transition-colors"
                      >
                        <Plus size={11} /> Add Expectation
                      </button>
                    </div>

                    {/* Add Role button */}
                    <button
                      type="button"
                      onClick={handleAddRole}
                      className="w-full px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed text-white"
                      style={{
                        background: "linear-gradient(135deg, #2D6A4F, #1B4332)",
                      }}
                      disabled={!newRole.role}
                    >
                      <Plus size={14} /> Add Role
                    </button>
                  </div>
                </div>

                <hr className="border-[#B8A790]/35" />

                {/* Risk Register */}
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332] mb-3 flex items-center gap-1.5">
                    Risk Register & Assumptions
                  </h3>

                  {formErrors.risks && (
                    <p className="text-[11px] text-red-500 mb-4 font-medium">
                      {formErrors.risks}
                    </p>
                  )}

                  <div className="space-y-3">
                    {risks.map((risk, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-[#1B4332]/65 w-8 flex-shrink-0">
                          #{index + 1}
                        </span>
                        <input
                          type="text"
                          value={risk}
                          onChange={(e) =>
                            handleUpdateRisk(index, e.target.value)
                          }
                          className={`flex-1 ${inputCls}`}
                          style={inputStyle}
                          placeholder="Describe a risk or assumption..."
                        />
                        {risks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRisk(index)}
                            className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={handleAddRisk}
                      className="text-xs flex items-center gap-1.5 text-[#2D6A4F] font-bold hover:text-[#1B4332] transition-colors"
                    >
                      <Plus size={14} /> Add Risk or Assumption
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-5 max-w-3xl"
              >
                {formErrors.csfs && (
                  <div
                    className="p-3 mb-4 rounded-xl"
                    style={{
                      background: "linear-gradient(135deg, #FFFBEB, #FFF8E1)",
                      border: "1px solid rgba(245, 158, 11, 0.25)",
                    }}
                  >
                    <p className="text-xs text-amber-600 font-semibold">
                      {formErrors.csfs}
                    </p>
                  </div>
                )}
                {formErrors.weight && (
                  <div
                    className="p-3 mb-4 rounded-xl"
                    style={{
                      background: "linear-gradient(135deg, #FEF2F2, #FFF1F2)",
                      border: "1px solid rgba(239, 68, 68, 0.2)",
                    }}
                  >
                    <p className="text-xs text-red-500 font-semibold">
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer actions bar */}
        <div className="px-6 py-3 bg-[#EAE3DB] border-t border-[#B8A790]/40 flex items-center justify-between">
          <div>
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white text-[#1B4332] border border-[#B8A790] hover:bg-[#EAE3DB] transition-all shadow-sm"
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-500 bg-white/60 hover:bg-white hover:text-gray-700 transition-all border border-[#B8A790]/50"
            >
              Cancel & Discard
            </button>
            {currentStep < 4 ? (
              <button
                type="button"
                onClick={() => {
                  if (validateStep(currentStep)) {
                    setCurrentStep((prev) => prev + 1);
                  }
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-white transition-all hover:shadow-md"
                style={{
                  background: "linear-gradient(135deg, #2D6A4F, #1B4332)",
                }}
              >
                Next <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-white transition-all hover:shadow-md"
                style={{
                  background: "linear-gradient(135deg, #2D6A4F, #1B4332)",
                }}
              >
                <Save size={14} />
                {isCreatingNewVersion ? "Create Version" : "Save Charter"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};




