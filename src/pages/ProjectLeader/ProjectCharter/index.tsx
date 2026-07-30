// @/pages/ProjectLeader/ProjectCharter/index.tsx

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { Shield, AlertCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  UserRole,
  ProjectCharterState,
  CharterVersion,
  CharterStatus,
  Stakeholder,
  RoleResponsibility,
  ProjectType,
  CriticalSuccessFactor,
  KRA,
  ProjectMentor,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { TableSkeleton } from "@/components/skeleton";
import { ProjectCharterView } from "@/pages/ProjectLeader/ProjectCharter/projectCharterView";
import { CharterEditMode } from "@/pages/ProjectLeader/ProjectCharter/charterEditMode";
import {
  getProjectById,
  createProjectCharter,
  getProjectCharterVersions,
  createNewCharterVersion,
  updatecharterVersion,
  getCharterVersionById,
  acceptCharterVersion,
  getallprojectmembers,
  getProjectmeta,
  submitCharterVersionForReview,
  submitCharterReviewDecision,
  getNicCodes,
} from "@/services/pis.service";

const mapKRADbToFrontend = (kra: any): KRA => {
  return {
    id: kra.id || `kra-${Date.now()}-${Math.random()}`,
    title: kra.title || "",
    description: kra.description || "",
    weight: Number(kra.weight) || 0,
    displayOrder: kra.displayOrder || 1,
    subKras: Array.isArray(kra.subKras)
      ? kra.subKras.map((sub: any) => mapKRADbToFrontend(sub))
      : [],
  };
};

// Helper to normalize CSFs
const convertToNewCSFFormat = (
  legacyCSFs: any[],
): CriticalSuccessFactor[] => {
  if (!legacyCSFs || !Array.isArray(legacyCSFs)) return [];

  return legacyCSFs.map((csf: any) => {
    const rawKras = csf.kras || [];
    let mappedKras = Array.isArray(rawKras) ? rawKras : [];
    if (mappedKras.length === 0 && csf.targetOutcome && typeof csf.targetOutcome === "string") {
      mappedKras = csf.targetOutcome
        .split(",")
        .map((item: string) => item.trim())
        .filter((item: string) => item.length > 0)
        .map((item: string, idx: number) => ({
          id: `kra-reconstructed-${idx}-${Date.now()}-${Math.random()}`,
          title: `KRA ${idx + 1}`,
          description: item,
          weight: 0,
          subKras: [],
        }));
    } else {
      mappedKras = mappedKras.map((kra: any) => mapKRADbToFrontend(kra));
    }

    return {
      id: csf.id || `csf-${Date.now()}-${Math.random()}`,
      csf: csf.objective || csf.csf || "",
      kras: mappedKras,
      weight: Number(csf.weight) || 0,
      trl: Number(csf.projectedTRL) || Number(csf.trl) || 1,
      startDate: csf.startDate || "",
      deadline: csf.endDate || csf.deadline || "",
      budget: Number(csf.projectedBudget) || Number(csf.budget) || 0,
    };
  });
};

// Helper to format charter version from backend
const formatCharterVersion = (
  v: any,
  projectName: string,
  projectIndustry: string,
  projectNicCode: string,
): CharterVersion => {
  const risksText = v.risksAndAssumptions || v.risksAndChallenges || "";
  return {
    id: v.id,
    version: `v${v.versionNumber}`,
    versionNumber: v.versionNumber,
    status: v.validationStatus || "DRAFT",
    projectName: v.projectName || projectName,
    projectType: v.projectType || "PRODUCT",
    industry: v.industry || projectIndustry,
    nicCode: v.nicCode || projectNicCode,
    aim: v.aim || v.projectAim || "",
    mission: v.mission || "",
    vision: v.vision || "",
    problemIdentified: v.problemIdentified || "",
    stakeholders: v.stakeholders || [],
    rolesAndResponsibilities: v.rolesAndResponsibilities || [],
    timeline: v.timeline || {
      startDate: v.projectstart || "",
      endDate: v.projectend || "",
      milestones: [],
    },
    successFactors: convertToNewCSFFormat(v.csfs || []),
    csfs: v.csfs || [],
    risksAndAssumptions: risksText,
    risksAndChallenges: risksText,
    approvalDate: v.approvalDate || "",
    createdBy: v.createdBy || "",
    createdAt: v.createdAt,
    updatedAt: v.updatedAt || v.createdAt,
    versionDate: new Date(v.createdAt).toLocaleDateString(),
    validationFeedback: [],
    projectstart: v.projectstart,
    projectend: v.projectend,
    projectAim: v.projectAim || v.aim || "",
  };
};

// Sub-component: LoadingSpinner
interface LoadingSpinnerProps {
  containerStyle: React.CSSProperties;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ containerStyle }) => (
  <div style={containerStyle} className="p-6">
    <TableSkeleton />
  </div>
);

// Sub-component: AccessRestricted
interface AccessRestrictedProps {
  containerStyle: React.CSSProperties;
  onBack: () => void;
}

const AccessRestricted: React.FC<AccessRestrictedProps> = ({ containerStyle, onBack }) => (
  <div style={containerStyle}>
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="max-w-md w-full">
        <div
          className="bg-white rounded-2xl border p-8 text-center"
          style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
        >
          <div
            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: "#FEE2E2" }}
          >
            <Shield size={32} style={{ color: "#EF4444" }} />
          </div>
          <h2
            className="text-xl font-semibold mb-2"
            style={{ color: "#111827" }}
          >
            Access Restricted
          </h2>
          <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
            Only project leaders, co-leaders and mentors can view the project
            charter.
          </p>
          <button
            onClick={onBack}
            className="px-6 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
            style={{
              background: "linear-gradient(135deg, #993300, #CC4400)",
              color: "white",
            }}
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  </div>
);

// Sub-component: WarningModal
interface WarningModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  onClose: () => void;
}

const WarningModal: React.FC<WarningModalProps> = ({ isOpen, title, description, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 flex items-center justify-center z-[9999] p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative bg-white rounded-2xl border border-gray-300 shadow-2xl p-6 max-w-md w-full overflow-hidden text-center z-10"
        >
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4 text-amber-600">
            <span className="text-2xl font-bold">⚠️</span>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            {title}
          </h3>
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            {description}
          </p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gradient-to-r from-[#993300] to-[#CC4400] text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all"
          >
            Ok, Got it
          </button>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const ProjectCharter: React.FC = () => {
  const { projectId, versionId } = useParams<{
    projectId: string;
    versionId: string;
  }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>("MEMBER");
  const [projectName, setProjectName] = useState("Project");
  const [projectIndustry, setProjectIndustry] = useState("");
  const [projectNicCode, setProjectNicCode] = useState("");
  const [editingVersion, setEditingVersion] = useState<CharterVersion | null>(
    null,
  );
  const [showActiveCharterWarning, setShowActiveCharterWarning] =
    useState(false);
  const [projectMentors, setProjectMentors] = useState<ProjectMentor[]>([]);
  const [warningModal, setWarningModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
  }>({
    isOpen: false,
    title: "",
    description: "",
  });

  // State for viewing specific version
  const [viewingVersion, setViewingVersion] = useState<CharterVersion | null>(
    null,
  );
  const [isViewingSpecificVersion, setIsViewingSpecificVersion] =
    useState(false);

  // Determine mode from URL
  const pathname = window.location.pathname;
  const isCreateMode = pathname.includes("/charter/create");
  const isEditMode = pathname.includes("/charter/edit/");

  const [state, setState] = useState<ProjectCharterState>({
    activeVersionId: null,
    versions: [],
    isLoading: false,
    error: null,
  });

  const loadCharterData = async (
    projectId: string,
    currentProjName?: string,
    currentIndustry?: string,
    currentNicCode?: string
  ) => {
    try {
      const finalProjName = currentProjName || projectName || "Project";
      const finalIndustry = currentIndustry || projectIndustry || "";
      const finalNicCode = currentNicCode || projectNicCode || "";

      setState((prev) => ({ ...prev, isLoading: true }));

      const versionsRes = await getProjectCharterVersions(projectId);

      interface BackendVersion {
        id: string;
        versionNumber: number;
        validationStatus: CharterStatus;
        projectName?: string;
        projectType?: ProjectType;
        industry?: string;
        aim?: string;
        projectAim?: string;
        mission?: string;
        vision?: string;
        problemIdentified?: string;
        stakeholders: Stakeholder[];
        rolesAndResponsibilities?: RoleResponsibility[];
        timeline?: {
          startDate: string;
          endDate: string;
          milestones?: any[];
        };
        csfs?: Array<{
          id: string;
          objective: string;
          targetOutcome: string;
          weight: number;
          projectedTRL: number;
          startDate: string;
          endDate: string;
          projectedBudget: number;
          kras?: KRA[];
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
        projectstart?: string;
        projectend?: string;
      }

      let versions = (versionsRes.data.versions as BackendVersion[]).map(
        (v) => formatCharterVersion(v, finalProjName, finalIndustry, finalNicCode)
      );

      const activeVersionId = versionsRes.data.activeVersionId;

      if (activeVersionId) {
        try {
          const activeDetailRes = await getCharterVersionById(activeVersionId);
          const detailedActive = formatCharterVersion(
            activeDetailRes.data.version,
            finalProjName,
            finalIndustry,
            finalNicCode
          );
          versions = versions.map((v) => v.id === activeVersionId ? detailedActive : v);
        } catch (detailErr) {
          console.error("Failed to load detailed active version:", detailErr);
        }
      }

      setState({
        activeVersionId,
        versions,
        isLoading: false,
        error: null,
      });

      // Check if there's an active accepted version
      const hasActiveAcceptedVersion = versions.some(
        (v) =>
          v.id === versionsRes.data.activeVersionId && v.status === "ACCEPTED",
      );

      if (!hasActiveAcceptedVersion && versions.length > 0) {
        setShowActiveCharterWarning(true);
      } else {
        setShowActiveCharterWarning(false);
      }
    } catch (err) {
      console.error("Failed to load charter", err);
      setState({
        activeVersionId: null,
        versions: [],
        isLoading: false,
        error: "Failed to load charter",
      });
    }
  };

  const loadVersionForEdit = async (
    versionId: string,
    currentProjName?: string,
    currentIndustry?: string,
    currentNicCode?: string
  ) => {
    try {
      const finalProjName = currentProjName || projectName || "Project";
      const finalIndustry = currentIndustry || projectIndustry || "";
      const finalNicCode = currentNicCode || projectNicCode || "";

      const res = await getCharterVersionById(versionId);
      const v = res.data?.version || res.data?.data || res.data;

      // If requested version is ACCEPTED, automatically create a new draft version from it
      if (v && v.status === "ACCEPTED") {
        try {
          const createRes = await createNewCharterVersion(v.id);
          const newVersionId =
            createRes.data?.data?.id ||
            createRes.data?.versionId ||
            createRes.data?.id ||
            createRes.data?.version?.id;

          if (newVersionId) {
            toast.success("Created new draft version for editing");
            await loadCharterData(projectId!, finalProjName, finalIndustry, finalNicCode);
            navigate(`/projects/${projectId}/charter/edit/${newVersionId}`);
            return;
          }
        } catch (createErr) {
          console.error("Failed to create draft version from accepted version", createErr);
        }
      }

      const formatted = formatCharterVersion(v, finalProjName, finalIndustry, finalNicCode);
      setEditingVersion(formatted);
    } catch (err) {
      console.error("Failed to load version for edit", err);
      navigate(`/projects/${projectId}/charter`);
    }
  };

  const loadVersionForView = async (
    versionId: string,
    currentProjName?: string,
    currentIndustry?: string,
    currentNicCode?: string
  ) => {
    try {
      const finalProjName = currentProjName || projectName || "Project";
      const finalIndustry = currentIndustry || projectIndustry || "";
      const finalNicCode = currentNicCode || projectNicCode || "";

      setState((prev) => ({ ...prev, isLoading: true }));
      const res = await getCharterVersionById(versionId);
      const v = res.data.version;
      const formatted = formatCharterVersion(v, finalProjName, finalIndustry, finalNicCode);

      setViewingVersion(formatted);
      setIsViewingSpecificVersion(true);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (err) {
      console.error("Failed to load version for view", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      toast.error("Failed to load the selected version");
    }
  };



  // Function to check if user can proceed with certain actions
  const canProceedWithActiveCharter = (): boolean => {
    const activeVersion = state.versions.find(
      (v) => v.id === state.activeVersionId,
    );
    return !!(activeVersion && activeVersion.status === "ACCEPTED");
  };

  // Helper to check if a role is a mentor/advisor role
  const isMentorRole = (role: string): boolean => {
    const r = role.toLowerCase();
    return (
      r.includes("mentor") ||
      r.includes("advisor") ||
      r === "functional mentor" ||
      r === "technical mentor" ||
      r === "industry mentor"
    );
  };

  useEffect(() => {
    if (!projectId) {
      navigate("/projects");
      return;
    }

    const fetchProjectData = async () => {
      try {
        setIsLoading(true);
        const metaData = await getProjectmeta(projectId);
        let currentProjName = "Project";
        let currentIndustry = "";
        let currentNicCode = "";

        if (metaData) {
          const nested = metaData.data || metaData;
          currentProjName = nested.projectName || nested.projectTitle || nested.name || "Project";
          currentIndustry = nested.industry || nested.sector || "";
          currentNicCode = nested.nicCode || nested.niccode || nested.nic_code || nested.NICCode || "";
        }

        const res = await getProjectById(projectId);
        const resData = res.data?.data || res.data?.project || res.data || {};
        const projectRole = res.data?.role?.projectRole || resData.projectRole;

        if (!currentProjName || currentProjName === "Project") {
          currentProjName = resData.projectTitle || resData.Teamname || resData.projectName || "Project";
        }

        if (!currentNicCode) {
          const projectNic = resData.nicCode || resData.niccode || resData.nic_code || resData.NICCode || resData.nic || "";
          if (projectNic) {
            currentNicCode = String(projectNic);
          }
        }

        if (!currentIndustry) {
          const projectIndustryVal = resData.industry || resData.sector || resData.projectPhase || "";
          if (projectIndustryVal) {
            currentIndustry = String(projectIndustryVal);
          }
        }

        // Cross-reference with getNicCodes() list to resolve missing NIC code or description
        try {
          const nicRes = await getNicCodes();
          const nicList = nicRes.data?.data || nicRes.data || [];
          if (Array.isArray(nicList) && nicList.length > 0) {
            if (currentNicCode) {
              const matched = nicList.find(
                (item: any) => String(item.code || item.nicCode || "").trim() === String(currentNicCode).trim()
              );
              if (matched && matched.description) {
                if (!currentIndustry) currentIndustry = matched.description;
              }
            } else if (currentIndustry) {
              const matched = nicList.find(
                (item: any) =>
                  item.description &&
                  item.description.toLowerCase().trim() === currentIndustry.toLowerCase().trim()
              );
              if (matched && (matched.code || matched.nicCode)) {
                currentNicCode = String(matched.code || matched.nicCode);
              }
            }
          }
        } catch (e) {
          console.error("getNicCodes error in index:", e);
        }

        setProjectName(currentProjName);
        setProjectIndustry(currentIndustry);
        setProjectNicCode(currentNicCode);

        const normalizedRole = String(projectRole || "").toLowerCase();

        if (normalizedRole === "leader") setUserRole("LEADER");
        else if (normalizedRole === "co_leader") setUserRole("CO_LEADER");
        else if (isMentorRole(normalizedRole)) setUserRole("MENTOR");
        else setUserRole("MEMBER");

        // Fetch project members and extract mentors
        try {
          const members = await getallprojectmembers(projectId);
          const mentors: ProjectMentor[] = (members || [])
            .filter((m: any) => isMentorRole(m.role || ""))
            .map((m: any) => ({
              id: m.userId || m.user_id || m.user?.id || m.id,
              userId: m.userId || m.user_id || m.user?.id || m.id,
              name: m.name || m.username || m.email || "Unknown",
              email: m.email || "",
              role: m.role || "Mentor",
              category: m.category || "MENTORSHIP_AND_ADVISORY",
            }));
          setProjectMentors(mentors);
        } catch (mentorErr) {
          console.error("Failed to fetch project mentors", mentorErr);
          setProjectMentors([]);
        }

        await loadCharterData(projectId, currentProjName, currentIndustry, currentNicCode);

        // If in edit mode, load the specific version
        if (isEditMode && versionId) {
          await loadVersionForEdit(versionId, currentProjName, currentIndustry, currentNicCode);
        }
      } catch (err) {
        console.error("Failed to load project", err);
        navigate("/projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId, navigate, isEditMode, versionId, projectNicCode]);

  const handleBackToDashboard = () => {
    navigate(`/projects/${projectId}`);
  };

  const handleCreateNewVersion = () => {
    // Check if there's an active accepted charter before creating new version
    if (!canProceedWithActiveCharter() && state.versions.length > 0) {
      setWarningModal({
        isOpen: true,
        title: "Active Version Required",
        description: "You must have an ACCEPTED and ACTIVE charter version before creating a new version. Please accept a charter version and make it active first.",
      });
      return;
    }

    const acceptedVersion = state.versions.find((v) => v.status === "ACCEPTED");

    if (!acceptedVersion && state.versions.length > 0) {
      setWarningModal({
        isOpen: true,
        title: "Accepted Version Required",
        description: "You must accept a version before creating a new one.",
      });
      return;
    }

    navigate(`/projects/${projectId}/charter/create`);
  };

  const handleEditDraft = async () => {
    const currentVersion = viewingVersion || state.versions.find((v) => v.id === state.activeVersionId) || state.versions[0];
    if (currentVersion) {
      await handleEditVersion(currentVersion.id);
    }
  };

  const handleViewVersion = (versionId: string) => {
    // Check if the version is already in state
    const version = state.versions.find((v) => v.id === versionId);
    if (version) {
      setViewingVersion(version);
      setIsViewingSpecificVersion(true);
    } else {
      // Fetch from API if not in state
      loadVersionForView(versionId);
    }
  };

  const handleEditVersion = async (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (!version || !projectId) return;

    if (version.status === "ACCEPTED") {
      try {
        setIsLoading(true);
        const res = await createNewCharterVersion(version.id);
        const newVersionId = res.data.versionId || res.data.id;
        toast.success("Created new draft version for editing");
        await loadCharterData(projectId);
        navigate(`/projects/${projectId}/charter/edit/${newVersionId}`);
      } catch (err) {
        console.error("Failed to create new draft from accepted version", err);
        toast.error("Failed to create new version draft");
      } finally {
        setIsLoading(false);
      }
    } else {
      navigate(`/projects/${projectId}/charter/edit/${versionId}`);
    }
  };

  /**
   * Accept a charter version.
   * If no mentors exist: submit first (to set SUBMITTED status), then accept.
   * If mentors exist but status is SUBMITTED (mentor approved): just accept.
   */
  const handleAcceptVersion = async (versionId: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      const version = state.versions.find((v) => v.id === versionId);

      // For projects WITHOUT mentors, auto-submit then accept
      if (projectMentors.length === 0 && version?.status === "DRAFT") {
        await submitCharterVersionForReview(versionId, {});
      }

      await acceptCharterVersion(versionId);
      await loadCharterData(projectId!);
      // Reset viewing mode after accept
      setIsViewingSpecificVersion(false);
      setViewingVersion(null);

      toast.success("Charter version accepted and activated successfully!");
    } catch (err) {
      console.error("Failed to accept version", err);
      toast.error("Failed to accept charter version");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  /**
   * Send charter version to a mentor for review.
   * This submits the charter (DRAFT -> SUBMITTED) and assigns a reviewer.
   */
  const handleSendToReview = async (versionId: string, mentorIds: string[]) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      await Promise.all(
        mentorIds.map(mentorId => submitCharterVersionForReview(versionId, { mentorId }))
      );
      await loadCharterData(projectId!);
      toast.success("Charter sent to selected reviewers!");
    } catch (err) {
      console.error("Failed to send for review", err);
      toast.error("Failed to send charter for review");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  /**
   * Mentor submits their review decision.
   * APPROVED: charter gets accepted + activated.
   * FEEDBACK: charter goes to NEEDS_REVISION with comments.
   */
  const handleReviewDecision = async (
    versionId: string,
    decision: "APPROVED" | "FEEDBACK",
    comments?: string,
  ) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      if (decision === "APPROVED") {
        // Mentor approves: accept the charter version
        await acceptCharterVersion(versionId);
        await loadCharterData(projectId!);
        toast.success("Charter approved and activated!");
      } else {
        // Mentor requests revision
        await submitCharterReviewDecision(versionId, { decision, comments });
        await loadCharterData(projectId!);
        toast.success("Feedback submitted. Leader will revise the charter.");
      }

      setIsViewingSpecificVersion(false);
      setViewingVersion(null);
    } catch (err) {
      console.error("Failed to submit review decision", err);
      toast.error("Failed to submit review decision");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const handleMakeActive = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "ACCEPTED") {
      setState((prev) => ({ ...prev, activeVersionId: versionId }));
      // If viewing a version, go back to active after making active
      if (isViewingSpecificVersion) {
        setIsViewingSpecificVersion(false);
        setViewingVersion(null);
      }
      setShowActiveCharterWarning(false);
      toast.success("Active charter version updated successfully!");
    }
  };

  const handleDeleteVersion = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "DRAFT") {
      setState((prev) => ({
        ...prev,
        versions: prev.versions.filter((v) => v.id !== versionId),
      }));
      // If viewing the deleted version, go back to active
      if (isViewingSpecificVersion && viewingVersion?.id === versionId) {
        setIsViewingSpecificVersion(false);
        setViewingVersion(null);
      }
    }
  };

  const handleSubmitCharter = async (data: Partial<CharterVersion>) => {
    if (!projectId) return;

    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      const enrichedData = {
        ...data,
        projectName: data.projectName || projectName,
        industry: data.industry || projectIndustry,
        nicCode: data.nicCode || projectNicCode,
      };

      setProjectName(enrichedData.projectName);
      setProjectIndustry(enrichedData.industry);
      setProjectNicCode(enrichedData.nicCode);

      if (isEditMode && editingVersion) {
        let targetVersionId = editingVersion.id;

        // If editing an ACCEPTED version, create a new draft version first to prevent 409 Conflict
        if (editingVersion.status === "ACCEPTED") {
          const createRes = await createNewCharterVersion(editingVersion.id);
          const newVersionId =
            createRes.data?.data?.id ||
            createRes.data?.versionId ||
            createRes.data?.id ||
            createRes.data?.version?.id;

          if (newVersionId) {
            targetVersionId = newVersionId;
          }
        }

        await updatecharterVersion(targetVersionId, enrichedData);
      } else if (!state.activeVersionId) {
        await createProjectCharter(projectId, enrichedData);
      } else if (isCreateMode) {
        const acceptedVersion = state.versions.find(
          (v) => v.status === "ACCEPTED",
        );

        if (!acceptedVersion && state.versions.length > 0) {
          toast.error("You must accept a version before creating a new one.");
          navigate(`/projects/${projectId}/charter`);
          return;
        }

        if (acceptedVersion) {
          const res = await createNewCharterVersion(acceptedVersion.id);
          const newVersionId =
            res.data?.data?.id ||
            res.data?.versionId ||
            res.data?.id ||
            res.data?.version?.id;

          if (newVersionId) {
            await updatecharterVersion(newVersionId, enrichedData);
          } else {
            await createProjectCharter(projectId, enrichedData);
          }
        } else {
          await createProjectCharter(projectId, enrichedData);
        }
      }

      await loadCharterData(projectId, enrichedData.projectName, enrichedData.industry, enrichedData.nicCode);
      toast.success("Charter saved successfully!");
      navigate(`/projects/${projectId}/charter`);
    } catch (err) {
      console.error("Charter submission failed", err);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to submit charter",
      }));
      toast.error("Failed to save charter version.");
    }
  };

  const handleCancelEdit = () => {
    navigate(`/projects/${projectId}/charter`);
  };

  // Determine which version to display
  const activeVersion = state.versions.find(
    (v) => v.id === state.activeVersionId,
  );

  const baseVersion = isViewingSpecificVersion ? viewingVersion : activeVersion;

  const safeDisplayVersion = baseVersion
    ? {
        ...baseVersion,
        successFactors: baseVersion.successFactors || [],
        stakeholders: baseVersion.stakeholders || [],
        rolesAndResponsibilities: baseVersion.rolesAndResponsibilities || [],
        validationFeedback: baseVersion.validationFeedback || [],
        risksAndChallenges: baseVersion.risksAndChallenges || "",
        projectAim: baseVersion.projectAim || baseVersion.aim || "",
        aim: baseVersion.aim || "",
        mission: baseVersion.mission || "",
        vision: baseVersion.vision || "",
        problemIdentified: baseVersion.problemIdentified || "",
        projectName: baseVersion.projectName || projectName,
        projectType: baseVersion.projectType || "PRODUCT",
        industry: baseVersion.industry || projectIndustry,
        nicCode: baseVersion.nicCode || projectNicCode,
        timeline: baseVersion.timeline || {
          startDate: baseVersion.projectstart || "",
          endDate: baseVersion.projectend || "",
          milestones: [],
        },
        approvalDate: baseVersion.approvalDate || "",
        version: baseVersion.version || "v1",
        versionNumber: baseVersion.versionNumber || 1,
        status: baseVersion.status || "DRAFT",
        createdBy: baseVersion.createdBy || "",
        createdAt: baseVersion.createdAt || new Date().toISOString(),
        id: baseVersion.id,
        updatedAt: baseVersion.updatedAt || new Date().toISOString(),
        projectstart: baseVersion.projectstart,
        projectend: baseVersion.projectend,
        isActive: baseVersion.id === state.activeVersionId,
      }
    : null;

  // Container styles to offset header and sidebar
  const containerStyle = {
    width: "100%",
    minHeight: "100%",
    backgroundColor: "transparent",
  };

  // Show edit mode (when URL has /edit)
  if (isEditMode && editingVersion) {
    return (
      <div className="w-full md:min-h-[calc(100vh-64px)] -m-1 md:-m-2 p-4 md:p-6 bg-white flex flex-col flex-grow">
        <CharterEditMode
          initialData={editingVersion}
          userRole={userRole}
          isCreatingNewVersion={false}
          projectId={projectId}
          onSubmit={handleSubmitCharter}
          onCancel={handleCancelEdit}
        />
      </div>
    );
  }

  // Show create mode (when URL has /create)
  if (isCreateMode) {
    return (
      <div className="w-full md:min-h-[calc(100vh-64px)] -m-1 md:-m-2 p-4 md:p-6 bg-white flex flex-col flex-grow">
        <CharterEditMode
          userRole={userRole}
          isCreatingNewVersion={true}
          projectId={projectId}
          onSubmit={handleSubmitCharter}
          onCancel={handleCancelEdit}
        />
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return <LoadingSpinner containerStyle={containerStyle} />;
  }

  // Show access denied for members (but allow MENTORs through)
  if (userRole === "MEMBER") {
    return <AccessRestricted containerStyle={containerStyle} onBack={handleBackToDashboard} />;
  }



  // Show view mode
  return (
    <div style={containerStyle}>
      {/* Active Charter Warning Banner */}
      {showActiveCharterWarning && !isViewingSpecificVersion && (
        <div
          className="mb-4 p-4 rounded-lg flex items-start gap-3"
          style={{
            backgroundColor: "#FEF3C7",
            border: `1px solid rgba(245, 158, 11, 0.4)`,
          }}
        >
          <AlertCircle
            size={20}
            style={{ color: "#F59E0B" }}
            className="flex-shrink-0 mt-0.5"
          />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: "#92400E" }}>
              ⚠️ No Active Accepted Charter
            </p>
            <p className="text-sm mt-1" style={{ color: "#92400E" }}>
              You don't have an ACCEPTED and ACTIVE charter version. Please
              accept a charter version and make it active to proceed with
              project operations.
            </p>
          </div>
        </div>
      )}

      <ProjectCharterView
        projectId={projectId!}
        projectName={projectName}
        userRole={userRole}
        state={state}
        displayVersion={safeDisplayVersion}
        onBackToDashboard={handleBackToDashboard}
        onCreateNewVersion={handleCreateNewVersion}
        onEditDraft={handleEditDraft}
        onViewVersion={handleViewVersion}
        onEditVersion={handleEditVersion}
        onAcceptVersion={handleAcceptVersion}
        onMakeActive={handleMakeActive}
        onDeleteVersion={handleDeleteVersion}
        projectMentors={projectMentors}
        onSendToReview={handleSendToReview}
        onReviewDecision={handleReviewDecision}
      />

      {/* Warning Modal */}
      <WarningModal
        isOpen={warningModal.isOpen}
        title={warningModal.title}
        description={warningModal.description}
        onClose={() => setWarningModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default ProjectCharter;
