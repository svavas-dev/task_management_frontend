// @/pages/ProjectLeader/ProjectCharter/index.tsx

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Shield, FileText, Plus } from "lucide-react";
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
} from "@/pages/ProjectLeader/ProjectCharter/types";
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
  getProjectmeta,
} from "@/services/pis.service";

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
  const [editingVersion, setEditingVersion] = useState<CharterVersion | null>(
    null,
  );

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

  const convertToNewCSFFormat = (
    legacyCSFs: any[],
  ): CriticalSuccessFactor[] => {
    if (!legacyCSFs || !Array.isArray(legacyCSFs)) return [];

    return legacyCSFs.map((csf: any) => ({
      id: csf.id || `csf-${Date.now()}-${Math.random()}`,
      csf: csf.objective || csf.csf || "",
      kras: csf.kras || [],
      weight: Number(csf.weight) || 0,
      trl: Number(csf.projectedTRL) || Number(csf.trl) || 1,
      startDate: csf.startDate || "",
      deadline: csf.endDate || csf.deadline || "",
      budget: Number(csf.projectedBudget) || Number(csf.budget) || 0,
    }));
  };

  const loadCharterData = async (projectId: string) => {
    try {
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

      const versions = (versionsRes.data.versions as BackendVersion[]).map(
        (v) => ({
          id: v.id,
          version: `v${v.versionNumber}`,
          versionNumber: v.versionNumber,
          status: v.validationStatus || "DRAFT",
          projectName: v.projectName || projectName,
          projectType: v.projectType || "PRODUCT",
          industry: v.industry || projectIndustry,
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
          risksAndAssumptions: v.risksAndChallenges || "",
          risksAndChallenges: v.risksAndChallenges || "",
          approvalDate: v.approvalDate || "",
          createdBy: v.createdBy || "",
          createdAt: v.createdAt,
          updatedAt: v.updatedAt || v.createdAt,
          versionDate: new Date(v.createdAt).toLocaleDateString(),
          validationFeedback: [],
          projectstart: v.projectstart,
          projectend: v.projectend,
          projectAim: v.projectAim || v.aim || "",
        }),
      );

      setState({
        activeVersionId: versionsRes.data.activeVersionId,
        versions,
        isLoading: false,
        error: null,
      });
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

  const loadVersionForEdit = async (versionId: string) => {
    try {
      const res = await getCharterVersionById(versionId);
      const v = res.data.version;

      const formatted: CharterVersion = {
        id: v.id,
        version: `v${v.versionNumber}`,
        versionNumber: v.versionNumber,
        status: v.validationStatus,
        projectName: v.projectName || projectName,
        projectType: v.projectType || "PRODUCT",
        industry: v.industry || projectIndustry,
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
        risksAndAssumptions: v.risksAndChallenges || "",
        risksAndChallenges: v.risksAndChallenges || "",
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
      setEditingVersion(formatted);
    } catch (err) {
      console.error("Failed to load version for edit", err);
      navigate(`/projects/${projectId}/charter`);
    }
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

        if (metaData?.data) {
          setProjectName(
            metaData.data.projectName || metaData.data.name || "Project",
          );
          setProjectIndustry(
            metaData.data.industry || metaData.data.sector || "",
          );
        } else if (metaData?.projectName) {
          setProjectName(metaData.projectName || "Project");
          setProjectIndustry(metaData.industry || "");
        }

        const res = await getProjectById(projectId);
        const { data, role } = res.data;
        const projectRole = role?.projectRole;

        if (
          !metaData?.data?.projectName &&
          !metaData?.projectName &&
          (data.projectTitle || data.Teamname)
        ) {
          setProjectName(data.projectTitle || data.Teamname || "Project");
        }

        const normalizedRole = String(projectRole || "").toLowerCase();

        if (normalizedRole === "leader") setUserRole("LEADER");
        else if (normalizedRole === "co_leader") setUserRole("CO_LEADER");
        else setUserRole("MEMBER");

        await loadCharterData(projectId);

        // If in edit mode, load the specific version
        if (isEditMode && versionId) {
          await loadVersionForEdit(versionId);
        }
      } catch (err) {
        console.error("Failed to load project", err);
        navigate("/projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId, navigate, isEditMode, versionId]);

  const handleBackToDashboard = () => {
    navigate(`/projects/${projectId}`);
  };

  const handleCreateNewVersion = () => {
    const acceptedVersion = state.versions.find((v) => v.status === "ACCEPTED");

    if (!acceptedVersion && state.versions.length > 0) {
      alert("You must accept a version before creating a new one.");
      return;
    }

    // Navigate to create mode URL
    navigate(`/projects/${projectId}/charter/create`);
  };

  const handleEditDraft = () => {
    const draftVersion = state.versions.find((v) => v.status === "DRAFT");
    if (draftVersion) {
      // Navigate to edit mode URL
      navigate(`/projects/${projectId}/charter/edit/${draftVersion.id}`);
    }
  };

  const handleViewVersion = async (_versionId: string) => {
    navigate(`/projects/${projectId}/charter`);
  };

  const handleEditVersion = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "DRAFT") {
      navigate(`/projects/${projectId}/charter/edit/${versionId}`);
    }
  };

  const handleAcceptVersion = async (versionId: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      await acceptCharterVersion(versionId);
      await loadCharterData(projectId!);
    } catch (err) {
      console.error("Failed to accept version", err);
      alert("Failed to accept charter version");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const handleMakeActive = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "ACCEPTED") {
      setState((prev) => ({ ...prev, activeVersionId: versionId }));
    }
  };

  const handleDeleteVersion = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "DRAFT") {
      setState((prev) => ({
        ...prev,
        versions: prev.versions.filter((v) => v.id !== versionId),
      }));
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
      };

      if (isEditMode && editingVersion) {
        // Update existing draft version
        await updatecharterVersion(editingVersion.id, enrichedData);
      } else if (!state.activeVersionId) {
        // First time creating charter
        await createProjectCharter(projectId, enrichedData);
      } else if (isCreateMode) {
        // Creating new version from accepted version
        const acceptedVersion = state.versions.find(
          (v) => v.status === "ACCEPTED",
        );

        if (!acceptedVersion && state.versions.length > 0) {
          alert("You must accept a version before creating a new one.");
          navigate(`/projects/${projectId}/charter`);
          return;
        }

        if (acceptedVersion) {
          const res = await createNewCharterVersion(acceptedVersion.id);
          const newVersionId = res.data.versionId;
          await updatecharterVersion(newVersionId, enrichedData);
        } else {
          await createProjectCharter(projectId, enrichedData);
        }
      }

      await loadCharterData(projectId);
      // After successful submit, navigate back to view mode
      navigate(`/projects/${projectId}/charter`);
    } catch (err) {
      console.error("Charter submission failed", err);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to submit charter",
      }));
    }
  };

  const handleCancelEdit = () => {
    // Navigate back to view mode
    navigate(`/projects/${projectId}/charter`);
  };

  const activeVersion = state.versions.find(
    (v) => v.id === state.activeVersionId,
  );

  const safeDisplayVersion = activeVersion
    ? {
        ...activeVersion,
        successFactors: activeVersion.successFactors || [],
        stakeholders: activeVersion.stakeholders || [],
        rolesAndResponsibilities: activeVersion.rolesAndResponsibilities || [],
        validationFeedback: activeVersion.validationFeedback || [],
        risksAndChallenges: activeVersion.risksAndChallenges || "",
        projectAim: activeVersion.projectAim || activeVersion.aim || "",
        aim: activeVersion.aim || "",
        mission: activeVersion.mission || "",
        vision: activeVersion.vision || "",
        problemIdentified: activeVersion.problemIdentified || "",
        projectName: activeVersion.projectName || projectName,
        projectType: activeVersion.projectType || "PRODUCT",
        industry: activeVersion.industry || projectIndustry,
        timeline: activeVersion.timeline || {
          startDate: activeVersion.projectstart || "",
          endDate: activeVersion.projectend || "",
          milestones: [],
        },
        approvalDate: activeVersion.approvalDate || "",
        version: activeVersion.version || "v1",
        versionNumber: activeVersion.versionNumber || 1,
        status: activeVersion.status || "DRAFT",
        createdBy: activeVersion.createdBy || "",
        createdAt: activeVersion.createdAt || new Date().toISOString(),
        id: activeVersion.id,
        updatedAt: activeVersion.updatedAt || new Date().toISOString(),
        projectstart: activeVersion.projectstart,
        projectend: activeVersion.projectend,
        isActive: activeVersion.id === state.activeVersionId,
      }
    : null;

  // Show edit mode (when URL has /edit)
  if (isEditMode && editingVersion) {
    return (
      <CharterEditMode
        initialData={editingVersion}
        userRole={userRole}
        isCreatingNewVersion={false}
        projectId={projectId}
        onSubmit={handleSubmitCharter}
        onCancel={handleCancelEdit}
      />
    );
  }

  // Show create mode (when URL has /create)
  if (isCreateMode) {
    return (
      <CharterEditMode
        userRole={userRole}
        isCreatingNewVersion={true}
        projectId={projectId}
        onSubmit={handleSubmitCharter}
        onCancel={handleCancelEdit}
      />
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div
        className="min-h-screen"
        style={{ backgroundColor: "#F8F9FA", marginLeft: "80px" }}
      >
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="relative">
              <div
                className="w-16 h-16 border-3 rounded-full animate-spin"
                style={{
                  borderColor: "rgba(59, 130, 246, 0.2)",
                  borderTopColor: "#3B82F6",
                }}
              />
            </div>
            <p className="mt-4 text-sm" style={{ color: "#6B7280" }}>
              Loading charter...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show access denied for members
  if (userRole === "MEMBER") {
    return (
      <div
        className="min-h-screen"
        style={{ backgroundColor: "#F8F9FA", marginLeft: "80px" }}
      >
        <div className="max-w-md mx-auto mt-16">
          <div
            className="bg-white rounded-2xl border p-8 text-center"
            style={{ borderColor: "#E5E7EB" }}
          >
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center bg-red-50">
              <Shield size={32} style={{ color: "#EF4444" }} />
            </div>
            <h2
              className="text-xl font-semibold mb-2"
              style={{ color: "#111827" }}
            >
              Access Restricted
            </h2>
            <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
              Only project leaders and co-leaders can view the project charter.
            </p>
            <button
              onClick={handleBackToDashboard}
              className="px-6 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md bg-blue-600 text-white"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show no charter found state
  if (!safeDisplayVersion && !isLoading) {
    const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
    return (
      <div
        className="min-h-screen"
        style={{ backgroundColor: "#F8F9FA", marginLeft: "80px" }}
      >
        <div className="max-w-2xl mx-auto mt-16">
          <div className="bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
            <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#993300] bg-opacity-10">
              <FileText size={40} className="text-[#993300]" />
            </div>
            <h2 className="text-2xl font-semibold mb-3 text-[#111827]">
              No Charter Found
            </h2>
            <p className="text-base mb-8 text-[#4B5563]">
              This project doesn't have a charter yet. Create one to define
              objectives and success factors.
            </p>
            {isLeader && (
              <button
                onClick={() =>
                  navigate(`/projects/${projectId}/charter/create`)
                }
                className="px-8 py-3 rounded-md text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
                style={{
                  background: "linear-gradient(135deg, #993300, #CC4400)",
                  color: "white",
                }}
              >
                <Plus size={20} />
                Create Project Charter
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Show view mode
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto py-4">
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
        />
      </div>
    </div>
  );
};

export default ProjectCharter;
