// src/pages/FunctionalMentor/Dashboard/index.tsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Award, 
  ShieldCheck, 
  Bell, 
  MessageSquare, 
  PieChart, 
  ArrowUpRight,
  Users,
  AlertTriangle,
  Mail,
  UserCheck,
  BookOpen,
  Calendar,
  Shield,
  FileText,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  Flag,
  Target,
  Lightbulb,
  Coins,
  TrendingUp,
  Wrench,
  Briefcase,
  Clock,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { routes } from '@/config/routes';
import { useAuth } from '@/hooks/useAuth';
import { useMentorProjects } from '@/hooks/useMentorProjects';
import { toast } from 'react-hot-toast';
import { TableSkeleton, TeamMemberSkeleton, ProjectsPageSkeleton } from '@/components/skeleton';
import ProjectCard from '@/pages/User/MyProjects/projectCard';

// Components
import OverviewTab from '@/pages/Mentor/Dashboard/overviewTab';

// Services
import { 
  getUserRoleInProject,
  getProjectCharterVersions,
  submitCharterReviewDecision,
  getCharterVersionById,
  getallprojectmembers
} from '@/services/pis.service';

const colors = {
  espresso: '#2C1810',
  weatheredSaddle: '#8B5A2B',
  desertSaddle: '#C66B3D',
  cream: '#FDF6E9',
  beige: '#FAF3E5'
};

const convertToNewCSFFormat = (legacyCSFs: any[]): any[] => {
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
          description: item,
        }));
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

const formatCharterVersion = (
  v: any,
  projectName: string,
  projectIndustry: string,
): any => {
  const risksText = v.risksAndAssumptions || v.risksAndChallenges || "";
  return {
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

const QuickActionCard = ({ title, icon: Icon, description, href }: any) => {
  const navigate = useNavigate();
  return (
    <button 
      onClick={() => navigate(href)}
      className="p-6 rounded-3xl border bg-white shadow-sm hover:shadow-xl transition-all group text-left border-transparent hover:border-orange-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-50 group-hover:bg-orange-50 transition-colors">
          <Icon className="w-6 h-6 text-gray-400 group-hover:text-orange-500 transition-colors" />
        </div>
        <div className="p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity bg-orange-100 text-orange-600">
           <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>
      <h3 className="font-bold text-lg mb-1" style={{ color: colors.espresso }}>{title}</h3>
      <p className="text-xs font-medium" style={{ color: colors.weatheredSaddle }}>{description}</p>
    </button>
  );
};

const MentorStakeholderCard: React.FC<{ role: any; isLast?: boolean }> = ({ role, isLast }) => {
  const [expanded, setExpanded] = React.useState(false);
  return (
    <div
      className="py-4 transition-all"
      style={{
        borderBottom: isLast ? "none" : "1px solid rgba(139, 105, 73, 0.15)",
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3 flex-1">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: "#FAF3E5",
              color: "#8B5A2B",
              border: `1px solid rgba(139, 105, 73, 0.2)`,
            }}
          >
            <UserCheck size={18} />
          </div>
          <div>
            <p className="text-base font-semibold text-gray-900">
              {role.role}
            </p>
            <p className="text-sm mt-0.5 text-gray-500">
              {role.stakeholderName || "Unassigned"}
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1.5 rounded hover:bg-gray-100 mt-1 animate-in fade-in"
        >
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>
      {expanded && (
        <div className="mt-4 pl-[52px] space-y-4 animate-in slide-in-from-top-2 duration-200 text-left">
          {role.responsibilities?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                  Responsibilities
                </span>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.responsibilities.map((resp: string, idx: number) => (
                  <li
                    key={idx}
                    className="text-sm flex items-start gap-2 text-gray-600 animate-in fade-in"
                  >
                    <span className="text-green-500 mt-0.5">•</span>
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {role.expectations?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                  Expectations
                </span>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.expectations.map((exp: string, idx: number) => (
                  <li
                    key={idx}
                    className="text-sm flex items-start gap-2 text-gray-600 animate-in fade-in"
                  >
                    <span className="text-blue-500 mt-0.5">→</span>
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface MentorCharterWorkspaceProps {
  projectName: string;
  versions: any[];
  displayVersion: any | null;
  onViewVersion: (versionId: string) => void;
  onReviewDecision: (versionId: string, decision: "APPROVED" | "FEEDBACK", comments?: string) => void;
  isLoading: boolean;
  colors: any;
}

const MentorCharterWorkspace: React.FC<MentorCharterWorkspaceProps> = ({
  projectName,
  versions,
  displayVersion,
  onViewVersion,
  onReviewDecision,
  isLoading,
}) => {
  const [showFeedback, setShowFeedback] = React.useState(false);
  const [comments, setComments] = React.useState("");

  if (isLoading) {
    return <TableSkeleton />;
  }

  if (versions.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
        <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
        <h3 className="text-lg font-bold text-gray-800">No Pushed Charters</h3>
        <p className="text-sm text-gray-500 max-w-md mx-auto mt-2">
          No project charter version has been submitted for review yet. The Project Leader must push a charter version to begin validation.
        </p>
      </div>
    );
  }

  const currentVersion = displayVersion || versions[0];
  if (!currentVersion) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "SUBMITTED":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wider">
            Pending Review
          </span>
        );
      case "ACCEPTED":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200 uppercase tracking-wider">
            Approved
          </span>
        );
      case "NEEDS_REVISION":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 uppercase tracking-wider">
            Needs Revision
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-50 text-gray-600 border border-gray-200 uppercase tracking-wider">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Control Header */}
      <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4 animate-in fade-in duration-300">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[#FDF6E9]">
            <Shield className="w-6 h-6 text-[#C66B3D]" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-gray-905 text-left">Charter Executive Dossier</h3>
            <p className="text-xs text-gray-500 mt-0.5 text-left">
              Review and approve structural configurations of <span className="font-bold">{projectName}</span>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Version Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase">Version</span>
            <select
              value={currentVersion.id}
              onChange={(e) => onViewVersion(e.target.value)}
              className="px-4 py-2 text-sm font-bold bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-800 transition-all cursor-pointer"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.versionNumber} ({v.status === "SUBMITTED" ? "Review Pending" : v.status})
                </option>
              ))}
            </select>
          </div>

          {getStatusBadge(currentVersion.status)}
        </div>
      </div>

      {/* Review Actions Panel */}
      {currentVersion.status === "SUBMITTED" && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 bg-[#FAF6F0] rounded-3xl border border-[#C66B3D]/20 shadow-md text-left"
        >
          {!showFeedback ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-gray-900">Awaiting Your Decision</h4>
                <p className="text-xs text-gray-600 mt-0.5">Please evaluate the proposed success factors, timelines, and governance structures below.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onReviewDecision(currentVersion.id, "APPROVED")}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-green-700 hover:bg-green-800 shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Approve Charter
                </button>
                <button
                  onClick={() => setShowFeedback(true)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" /> Request Revision
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-gray-900">Provide Revision Feedback</h4>
                <p className="text-xs text-gray-600 mt-0.5">Outline specific modifications the Project Leader needs to make before approval.</p>
              </div>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="e.g. Please revise Milestone 2 budget allocation, or increase testing TRL goals..."
                rows={3}
                className="w-full p-4 text-sm bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-800 transition-all resize-none"
              />
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowFeedback(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!comments.trim()) {
                      toast.error("Feedback comments are required for revision requests.");
                      return;
                    }
                    onReviewDecision(currentVersion.id, "FEEDBACK", comments);
                    setShowFeedback(false);
                    setComments("");
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#C66B3D] hover:bg-[#8B5A2B] shadow-md transition-all active:scale-95"
                >
                  Submit Revision Request
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Redesigned Executive Dossier Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Strategic Vision & Context */}
        <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-5 h-5 text-[#8B5A2B]" />
            <h4 className="font-bold text-base text-gray-900 text-left">1. Strategic Scope & Problem Statement</h4>
          </div>
          
          <div className="p-5 rounded-2xl bg-[#FDF6E9]/40 border border-[#FAF3E5] space-y-3 text-left">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Problem Identified</p>
              <blockquote className="mt-1.5 pl-4 border-l-2 border-[#C66B3D] text-sm italic text-gray-700 leading-relaxed">
                "{currentVersion.problemIdentified || "No problem statement provided."}"
              </blockquote>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 text-left">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Project Aim</p>
              <p className="text-sm font-semibold text-gray-800 mt-2 leading-relaxed">{currentVersion.aim || "Not specified."}</p>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Mission Statement</p>
              <p className="text-sm font-semibold text-gray-800 mt-2 leading-relaxed">{currentVersion.mission || "Not specified."}</p>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Long-term Vision</p>
              <p className="text-sm font-semibold text-gray-800 mt-2 leading-relaxed">{currentVersion.vision || "Not specified."}</p>
            </div>
          </div>
        </div>

        {/* Card 2: Execution Timeline & Roadmaps */}
        <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-4 text-left">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-[#8B5A2B]" />
            <h4 className="font-bold text-base text-gray-900">2. Development Timeline</h4>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Start Date</span>
              <p className="text-sm font-bold text-gray-800 mt-1">
                {currentVersion.timeline?.startDate ? new Date(currentVersion.timeline.startDate).toLocaleDateString() : "Not set"}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Target End Date</span>
              <p className="text-sm font-bold text-gray-800 mt-1">
                {currentVersion.timeline?.endDate ? new Date(currentVersion.timeline.endDate).toLocaleDateString() : "Not set"}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Milestone Progress Tracking</h5>
            {currentVersion.timeline?.milestones?.length > 0 ? (
              <div className="space-y-4 pl-2 relative border-l border-amber-900/10 ml-2">
                {currentVersion.timeline.milestones.map((m: any, idx: number) => (
                  <div key={idx} className="relative pl-6">
                    <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-[#C66B3D]" />
                    <span className="text-[10px] font-bold text-[#8B5A2B]">{m.date ? new Date(m.date).toLocaleDateString() : "No Date"}</span>
                    <h6 className="text-xs font-bold text-gray-800 mt-0.5">{m.title}</h6>
                    <p className="text-[11px] text-gray-500 mt-0.5">{m.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">No milestones explicitly configured in this version.</p>
            )}
          </div>
        </div>

        {/* Card 3: Risks & Assumptions */}
        <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between text-left">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-[#8B5A2B]" />
              <h4 className="font-bold text-base text-gray-900">3. Risks & Assumptions</h4>
            </div>
            
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Identified Risks & Assumptions</p>
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
              {(() => {
                const risksText = currentVersion.risksAndAssumptions || currentVersion.risksAndChallenges || "";
                const risksArray = risksText.split("\n").map((r: string) => r.trim()).filter((r: string) => r.length > 0);
                if (risksArray.length === 0) {
                  return <p className="text-sm text-gray-500 italic">No risks or assumptions logged in this version.</p>;
                }
                return risksArray.map((risk: string, i: number) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 p-3 rounded-lg bg-gray-50 border border-gray-100"
                  >
                    <div className="w-2 h-2 rounded-full mt-1.5 bg-[#C66B3D]" />
                    <p className="text-sm flex-1 text-gray-700 leading-relaxed">{risk}</p>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>

        {/* Card 4: Roles & Responsibilities */}
        <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-4 lg:col-span-2 text-left">
          <div className="flex items-center gap-2 mb-2">
            <UserCheck className="w-5 h-5 text-[#8B5A2B]" />
            <h4 className="font-bold text-base text-gray-900">4. Roles & Responsibilities</h4>
          </div>
          
          <div className="p-2">
            {currentVersion.rolesAndResponsibilities?.length > 0 ? (
              <div className="space-y-1">
                {currentVersion.rolesAndResponsibilities.map((role: any, idx: number) => (
                  <MentorStakeholderCard
                    key={role.id || idx}
                    role={role}
                    isLast={idx === currentVersion.rolesAndResponsibilities.length - 1}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-2xl border border-gray-100">
                <UserCheck className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-500 italic">No roles defined yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Card 5: Critical Success Factors (CSFs & KRAs) */}
        <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-4 lg:col-span-2 text-left">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-[#8B5A2B]" />
            <h4 className="font-bold text-base text-gray-900">5. Critical Success Factors (CSFs) & Key Results</h4>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-inner">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="p-3 font-bold text-gray-500 w-1/3">Objective / CSF</th>
                  <th className="p-3 font-bold text-gray-500">Weight</th>
                  <th className="p-3 font-bold text-gray-500">Target TRL</th>
                  <th className="p-3 font-bold text-gray-500">Projected Budget</th>
                  <th className="p-3 font-bold text-gray-500">Deadline</th>
                  <th className="p-3 font-bold text-gray-500 w-1/4">Key Result Areas (KRAs)</th>
                </tr>
              </thead>
              <tbody>
                {currentVersion.successFactors?.length > 0 ? (
                  currentVersion.successFactors.map((csf: any, idx: number) => (
                    <tr key={csf.id || idx} className="border-b border-gray-50 hover:bg-gray-50/50 align-top">
                      <td className="p-3 font-semibold text-gray-800 leading-relaxed">{csf.csf}</td>
                      <td className="p-3 text-gray-700 font-bold">{csf.weight}%</td>
                      <td className="p-3 text-amber-800 font-bold">TRL {csf.trl}</td>
                      <td className="p-3 text-green-700 font-bold">₹{Number(csf.budget).toLocaleString()}</td>
                      <td className="p-3 text-gray-600 font-semibold">{csf.deadline ? new Date(csf.deadline).toLocaleDateString() : "N/A"}</td>
                      <td className="p-3">
                        {csf.kras?.length > 0 ? (
                          <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-600">
                            {csf.kras.map((kra: any, kIdx: number) => (
                              <li key={kra.id || kIdx} className="leading-relaxed">{kra.description}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-gray-400 italic">No specific KRAs</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-400 italic">No success factors defined.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

const GeneralMentorDashboard: React.FC<{
  projects: any[];
  isLoading: boolean;
}> = ({ projects, isLoading }) => {
  const navigate = useNavigate();
  const [pendingApprovals, setPendingApprovals] = React.useState<any[]>([]);
  const [loadingApprovals, setLoadingApprovals] = React.useState<boolean>(false);

  React.useEffect(() => {
    localStorage.setItem("activeView", "mentor");
  }, []);

  React.useEffect(() => {
    if (projects.length > 0) {
      const fetchApprovals = async () => {
        try {
          setLoadingApprovals(true);
          const approvals: any[] = [];
          await Promise.all(
            projects.map(async (project) => {
              try {
                const res = await getProjectCharterVersions(project.id);
                const versions = res.data?.versions || [];
                const pending = versions.filter((v: any) => v.validationStatus === "SUBMITTED");
                pending.forEach((v: any) => {
                  approvals.push({
                    id: v.id,
                    projectId: project.id,
                    projectTitle: project.projectTitle,
                    versionNumber: v.versionNumber,
                    submittedAt: v.createdAt || new Date().toISOString(),
                  });
                });
              } catch (e) {
                console.error("Failed to fetch charter versions for project " + project.id, e);
              }
            })
          );
          setPendingApprovals(approvals);
        } catch (err) {
          console.error("Failed to fetch pending approvals:", err);
        } finally {
          setLoadingApprovals(false);
        }
      };

      fetchApprovals();
    }
  }, [projects]);

  if (isLoading) {
    return <ProjectsPageSkeleton />;
  }

  const visibleProjects = projects.slice(0, 3);
  const hasMoreProjects = projects.length > 3;

  return (
    <div className="w-full space-y-8">
      {/* Projects Assigned Section */}
      {projects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 rounded-3xl"
          style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center bg-white/60">
            <Briefcase className="w-6 h-6" style={{ color: colors.weatheredSaddle }} />
          </div>
          <h3 className="text-lg font-bold mb-2" style={{ color: colors.espresso }}>No Assigned Projects</h3>
          <p className="text-sm max-w-md mx-auto" style={{ color: colors.weatheredSaddle }}>
            You currently have no projects assigned to you as a mentor or advisor.
          </p>
        </motion.div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center" style={{ color: colors.espresso }}>
              Assigned Projects
            </h2>
            {hasMoreProjects && (
              <button
                onClick={() => navigate(routes.projects)}
                className="text-xs font-bold transition-all hover:opacity-85"
                style={{ color: colors.desertSaddle }}
              >
                View More
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                progress={project.progress}
                members={project.members}
                role={project.userRole || "Mentor"}
                onClick={() => navigate(`/projects/${project.id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Pending Approvals Section */}
      {projects.length > 0 && (
        <div className="rounded-[2rem] p-6 border flex flex-col bg-[#D8CBB5] shadow-sm min-h-[250px]" style={{ borderColor: "#B8A790" }}>
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2" style={{ color: "#1B4332" }}>
              <Clock className="w-4 h-4" style={{ color: "#2D6A4F" }} /> Pending Approvals
            </h4>
            <span className="text-xs font-bold" style={{ color: "#3B5B47" }}>
              {pendingApprovals.length} validation{pendingApprovals.length !== 1 ? "s" : ""} pending
            </span>
          </div>

          {loadingApprovals ? (
            <div className="flex-grow flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#2D6A4F]" />
            </div>
          ) : pendingApprovals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto pr-1 flex-grow py-1">
              {pendingApprovals.map((approval, i) => (
                <motion.div
                  key={approval.id || i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  whileHover={{ y: -4, scale: 1.01, boxShadow: "0 12px 24px rgba(27,67,50,0.06)" }}
                  onClick={() => {
                    navigate(`/projects/${approval.projectId}/charter`);
                  }}
                  className="p-4 rounded-2xl border bg-white flex flex-col justify-between cursor-pointer transition-all h-[145px] text-left"
                  style={{ 
                    borderColor: "rgba(45, 106, 79, 0.15)",
                    borderLeft: `5px solid ${colors.desertSaddle}`
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold text-sm text-[#1B4332] line-clamp-1 flex-1">
                        {approval.projectTitle}
                      </h3>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span 
                          className="text-[9px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider border"
                          style={{
                            backgroundColor: `${colors.desertSaddle}20`,
                            color: colors.desertSaddle,
                            borderColor: `${colors.desertSaddle}40`
                          }}
                        >
                          v{approval.versionNumber}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider bg-orange-100 text-orange-850 border border-orange-200">
                          SUBMITTED
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-500 font-semibold line-clamp-2 mt-1.5 leading-relaxed">
                      A new project charter version has been submitted for validation. Please review and validate.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-2">
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold">
                      <Clock className="w-3.5 h-3.5 text-[#2D6A4F]" />
                      <span>{new Date(approval.submittedAt).toLocaleDateString()}</span>
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/projects/${approval.projectId}/charter`);
                      }}
                      className="px-3 py-1.5 rounded-lg text-[10px] font-extrabold text-white transition-all hover:scale-105 active:scale-95"
                      style={{ background: "linear-gradient(135deg, #2D6A4F, #1B4332)" }}
                    >
                      Review
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center bg-white/70 border border-dashed rounded-2xl flex-grow flex flex-col justify-center" style={{ borderColor: "#B8A790" }}>
              <CheckCircle className="w-10 h-10 mx-auto text-[#2D6A4F] mb-2" />
              <p className="text-xs font-bold text-[#1B4332]">All approvals completed!</p>
              <p className="text-[10px] mt-1 text-[#3B5B47]/80">You're fully up to date on today's validation goals.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface MentorDashboardContentProps {
  projectId?: string;
}

const MentorDashboardContent: React.FC<MentorDashboardContentProps> = ({ projectId }) => {
  const auth = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { projects, loading, refresh } = useMentorProjects("Functional Mentor");
  const [projectRole, setProjectRole] = React.useState<string>("");
  const [hasPendingCharter, setHasPendingCharter] = React.useState<boolean>(false);
  
  // Tabs: 'overview' | 'charter' | 'members'
  const initialTab = (searchParams.get("tab") as "overview" | "charter" | "members") || "overview";
  const [activeTab, setActiveTab] = React.useState<"overview" | "charter" | "members">(initialTab);

  // Charter approval state
  const [charterState, setCharterState] = React.useState<{
    activeVersionId: string | null;
    versions: any[];
    isLoading: boolean;
    error: string | null;
  }>({
    activeVersionId: null,
    versions: [],
    isLoading: false,
    error: null,
  });
  const [viewingVersion, setViewingVersion] = React.useState<any | null>(null);
  const [isViewingSpecific, setIsViewingSpecific] = React.useState<boolean>(false);

  // Members state
  const [members, setMembers] = React.useState<any[]>([]);
  const [loadingMembers, setLoadingMembers] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (projectId) {
      getUserRoleInProject(projectId)
        .then(res => {
          if (res?.role) {
            setProjectRole(res.role);
          }
        })
        .catch(err => console.error("Failed to fetch project role:", err));
    }
  }, [projectId]);
  
  const userName = auth.user?.name || "Mentor";
  const displayRole = projectRole || auth.user?.role || "Functional Mentor";

  const currentProject = projectId
    ? projects.find((p) => p.id === projectId)
    : null;

  const filteredProjects = projectId
    ? projects.filter((p) => p.id === projectId)
    : projects;

  if (!projectId) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#F9FAFB" }}>
        <div className="w-full px-6 pt-6 pb-6">
          <GeneralMentorDashboard projects={filteredProjects} isLoading={loading} />
        </div>
      </div>
    );
  }

  // Charter loaders
  const loadCharterData = async (shouldResetViewing = true) => {
    if (!projectId) return;
    try {
      setCharterState(prev => ({ ...prev, isLoading: true }));
      if (shouldResetViewing) {
        setIsViewingSpecific(false);
      }
      const versionsRes = await getProjectCharterVersions(projectId);
      const rawVersions = versionsRes.data?.versions || [];
      
      const formatted = rawVersions.map((v: any) => 
        formatCharterVersion(v, currentProject?.projectTitle || "Project", "")
      );
      
      const pushedVersions = formatted.filter((v: any) => 
        v.status === "SUBMITTED" || v.status === "ACCEPTED" || v.status === "NEEDS_REVISION"
      );
      
      const activeId = versionsRes.data?.activeVersionId || null;
      setCharterState({
        activeVersionId: activeId,
        versions: pushedVersions,
        isLoading: false,
        error: null,
      });

      const hasPending = pushedVersions.some((v: any) => v.status === "SUBMITTED");
      setHasPendingCharter(hasPending);

      const targetViewing = !isViewingSpecific || shouldResetViewing;

      if (targetViewing) {
        const submitted = pushedVersions.find((v: any) => v.status === "SUBMITTED");
        const active = pushedVersions.find((v: any) => v.id === activeId);
        const defaultVersion = submitted || active || pushedVersions[0] || null;
        
        if (defaultVersion) {
          try {
            const detailRes = await getCharterVersionById(defaultVersion.id);
            const detailedVersion = formatCharterVersion(detailRes.data.version, currentProject?.projectTitle || "Project", "");
            setViewingVersion(detailedVersion);
          } catch (detailErr) {
            console.error("Failed to load detailed default version:", detailErr);
            setViewingVersion(defaultVersion);
          }
        } else {
          setViewingVersion(null);
        }
      }
    } catch (err) {
      console.error("Failed to load charter versions:", err);
      setCharterState(prev => ({
        ...prev,
        isLoading: false,
        error: "Failed to load charter",
      }));
    }
  };

  const loadMembers = async () => {
    if (!projectId) return;
    try {
      setLoadingMembers(true);
      const res = await getallprojectmembers(projectId);
      setMembers(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Failed to fetch project members:", err);
    } finally {
      setLoadingMembers(false);
    }
  };

  React.useEffect(() => {
    if (projectId) {
      loadCharterData(true);
      loadMembers();
    }
  }, [projectId, currentProject]);

  React.useEffect(() => {
    const tabParam = searchParams.get("tab") as "overview" | "charter" | "members";
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tab: "overview" | "charter" | "members") => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleViewVersion = async (versionId: string) => {
    try {
      setCharterState(prev => ({ ...prev, isLoading: true }));
      const res = await getCharterVersionById(versionId);
      const v = res.data.version;
      const formatted = formatCharterVersion(v, currentProject?.projectTitle || "Project", "");
      setViewingVersion(formatted);
      setIsViewingSpecific(true);
    } catch (err) {
      console.error("Failed to load version for view:", err);
      toast.error("Failed to load the selected version");
    } finally {
      setCharterState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleReviewDecision = async (
    versionId: string,
    decision: "APPROVED" | "FEEDBACK",
    comments?: string
  ) => {
    try {
      setCharterState(prev => ({ ...prev, isLoading: true }));
      await submitCharterReviewDecision(versionId, { decision, comments });
      if (decision === "APPROVED") {
        toast.success("Charter approved successfully!");
      } else {
        toast.success("Feedback submitted. Leader will revise the charter.");
      }
      setIsViewingSpecific(false);
      await loadCharterData();
    } catch (err) {
      console.error("Failed to submit review decision:", err);
      toast.error("Failed to submit decision");
    } finally {
      setCharterState(prev => ({ ...prev, isLoading: false }));
    }
  };

  // Determine sub-role for single project metrics


  return (
    <div className="min-h-screen">
      <div className="w-full">
        {/* Top Header & Navigation Bar */}
        <div className="px-3 pt-3 pb-2">
          {/* Welcome Header */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center justify-between"
          >
            <div className="flex items-center space-x-6 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl" 
                   style={{ backgroundColor: colors.espresso }}>
                <Award className="w-8 h-8" style={{ color: colors.cream }} />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight lowercase first-letter:uppercase" 
                    style={{ color: colors.espresso }}>
                  {currentProject ? `Advisory: ${currentProject.projectTitle}` : "Mentor Control Center"}
                </h1>
                <div className="flex items-center gap-2 mt-2">
                  <p className="text-sm font-bold opacity-80" style={{ color: colors.weatheredSaddle }}>
                     {displayRole}
                  </p>
                  <div className="w-1 h-1 rounded-full bg-orange-400" />
                  <p className="text-xs font-bold" style={{ color: colors.desertSaddle }}>
                     {userName}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
               <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Project Status</p>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                     <p className="text-xs font-bold" style={{ color: colors.espresso }}>Systems Online</p>
                  </div>
               </div>
            </div>
          </motion.div>

          {/* Project Specific Tab Bar */}
          {projectId && (
            <div className="flex border-b mb-6 space-x-6" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
              <button
                onClick={() => handleTabChange("overview")}
                className={`pb-4 text-sm font-bold transition-all border-b-2 relative ${
                  activeTab === "overview" 
                    ? "text-amber-800 border-amber-800" 
                    : "text-gray-400 border-transparent hover:text-gray-600"
                }`}
              >
                Project Overview
              </button>
              <button
                onClick={() => handleTabChange("charter")}
                className={`pb-4 text-sm font-bold transition-all border-b-2 relative flex items-center gap-2 ${
                  activeTab === "charter" 
                    ? "text-amber-800 border-amber-800" 
                    : "text-gray-400 border-transparent hover:text-gray-600"
                }`}
              >
                <span>Charter Review</span>
                {hasPendingCharter && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C66B3D] animate-ping" />
                )}
              </button>
              <button
                onClick={() => handleTabChange("members")}
                className={`pb-4 text-sm font-bold transition-all border-b-2 relative ${
                  activeTab === "members" 
                    ? "text-amber-800 border-amber-800" 
                    : "text-gray-400 border-transparent hover:text-gray-600"
                }`}
              >
                Team Members
              </button>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div className="px-3 pb-4">
          <div className="mt-3 min-h-[500px]">
            {/* Global Control Center actions (only if not inside a specific project) */}
            {!projectId && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-in fade-in duration-300">
                 <QuickActionCard 
                    title="Action Governance" 
                    icon={ShieldCheck} 
                    description="Verify architectural compliance and logs." 
                    href={routes.mentorGovernance}
                 />
                 <QuickActionCard 
                    title="Activity Feed" 
                    icon={Bell} 
                    description="Review mentions and critical project alerts." 
                    href={routes.mentorNotifications}
                 />
                 <QuickActionCard 
                    title="Messaging" 
                    icon={MessageSquare} 
                    description="Connect with project leads and team members." 
                    href={routes.mentorCommunication}
                 />
                 <QuickActionCard 
                    title="Impact Analytics" 
                    icon={PieChart} 
                    description="Analyze your advisory footprint over time." 
                    href={routes.mentorDashboard + "/analytics"}
                 />
              </div>
            )}

            {projectId ? (
              <AnimatePresence mode="wait">
                {/* Tab 1: Overview */}
                {activeTab === "overview" && currentProject && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-8"
                  >

                    {/* Project Canvas Section */}
                    {(() => {
                      const canvasVersion = viewingVersion || charterState.versions?.[0] || {
                        aim: "No project aim defined in active charter.",
                        problemIdentified: "No problem statement defined.",
                        mission: "No mission statement defined.",
                        vision: "No vision statement defined.",
                        rolesAndResponsibilities: [],
                        stakeholders: [],
                        successFactors: [],
                        timeline: { startDate: "", endDate: "", milestones: [] },
                        risksAndAssumptions: "No risks logged.",
                      };

                      const sponsorRoles = canvasVersion.rolesAndResponsibilities?.filter((r: any) =>
                        ["leader", "sponsor", "owner", "client", "co-leader"].some(s => r.role?.toLowerCase().includes(s))
                      ) || [];

                      const resourceRoles = canvasVersion.rolesAndResponsibilities?.filter((r: any) =>
                        ["member", "developer", "engineer", "designer", "tester", "analyst", "manager"].some(s => r.role?.toLowerCase().includes(s))
                      ) || [];

                      const stakeholdersList = canvasVersion.stakeholders || [];
                      const successFactorsList = canvasVersion.successFactors || [];
                      const totalBudget = canvasVersion.successFactors?.reduce(
                        (sum: number, csf: any) => sum + (Number(csf.budget) || 0),
                        0
                      ) || 0;

                      const benefitsList = canvasVersion.successFactors?.flatMap((csf: any) => 
                        csf.kras?.map((k: any) => k.description) || []
                      ) || [];

                      return (
                        <div className="space-y-6">
                          {/* Canvas Grid */}
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                            
                            {/* COLUMN 1: FOUNDATION */}
                            <div className="lg:col-span-3 flex flex-col gap-4">
                              <div className="bg-gradient-to-r from-[#2C1810] to-[#3d2217] text-[#FAF3E5] font-extrabold text-center py-2 px-3 text-[11px] rounded-xl uppercase tracking-widest shadow-sm select-none border border-[#2C1810]/20">
                                Foundation
                              </div>
                              <motion.div 
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay: 0.1 }}
                                whileHover={{ y: -3 }}
                                className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-5 flex flex-col flex-1 shadow-sm hover:shadow-md transition-all duration-300 min-h-[350px]"
                              >
                                <div className="flex items-center gap-2.5 mb-4 border-b border-gray-100 pb-3">
                                  <div className="p-2 rounded-xl bg-orange-50 text-[#C66B3D] shrink-0">
                                    <Flag className="w-4.5 h-4.5" />
                                  </div>
                                  <div>
                                    <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wide">Purpose</h3>
                                    <p className="text-[10px] text-gray-400">Why are we doing the project?</p>
                                  </div>
                                </div>
                                <div className="space-y-4 text-xs text-gray-750 leading-relaxed mt-1 flex-1 overflow-y-auto max-h-[260px] pr-1">
                                  {canvasVersion.aim ? (
                                    <div>
                                      <h4 className="font-extrabold text-[9px] uppercase tracking-wider text-gray-400 mb-1.5">Project Aim</h4>
                                      <p className="bg-orange-50/15 p-3.5 rounded-xl border border-[#FAF3E5] shadow-sm leading-relaxed text-gray-700 font-medium">{canvasVersion.aim}</p>
                                    </div>
                                  ) : (
                                    <p className="text-gray-400 italic text-center py-4">No aim logged in active charter.</p>
                                  )}
                                  {canvasVersion.problemIdentified && (
                                    <div>
                                      <h4 className="font-extrabold text-[9px] uppercase tracking-wider text-gray-400 mb-1.5">Problem Statement</h4>
                                      <p className="bg-orange-50/15 p-3.5 rounded-xl border border-[#FAF3E5] shadow-sm leading-relaxed text-gray-700 font-medium">{canvasVersion.problemIdentified}</p>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            </div>

                            {/* COLUMN 2: PEOPLE */}
                            <div className="lg:col-span-5 flex flex-col gap-4">
                              <div className="bg-gradient-to-r from-[#8B5A2B] to-[#9e6732] text-[#FAF3E5] font-extrabold text-center py-2 px-3 text-[11px] rounded-xl uppercase tracking-widest shadow-sm select-none border border-[#8B5A2B]/20">
                                People
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                                <div className="flex flex-col gap-4 h-full">
                                  {/* Sponsorship */}
                                  <motion.div 
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.35, delay: 0.15 }}
                                    whileHover={{ y: -3 }}
                                    className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-4 flex flex-col shadow-sm hover:shadow-md transition-all duration-300 flex-1 min-h-[167px]"
                                  >
                                    <div className="flex items-center gap-2 mb-3 border-b border-gray-100 pb-2.5">
                                      <div className="p-1.5 rounded-lg bg-orange-50 text-[#C66B3D] shrink-0">
                                        <UserCheck className="w-4 h-4" />
                                      </div>
                                      <div>
                                        <h3 className="font-extrabold text-[11px] text-gray-900 uppercase tracking-wide">Sponsorship</h3>
                                        <p className="text-[9px] text-gray-400">Who is accountable?</p>
                                      </div>
                                    </div>
                                    <div className="text-xs text-gray-700 space-y-2 flex-1 overflow-y-auto max-h-[110px] pr-1">
                                      {sponsorRoles.length > 0 ? (
                                        sponsorRoles.map((role: any, i: number) => (
                                          <div key={i} className="bg-gradient-to-r from-orange-50/5 to-white p-2.5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2.5">
                                            <div className="w-6 h-6 rounded-full bg-orange-50 text-orange-700 flex items-center justify-center font-bold text-[9px] shrink-0 border border-orange-100">
                                              {(role.stakeholderName || "S").charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                              <span className="font-extrabold block text-gray-800 text-[9px] uppercase tracking-wider truncate">{role.role}</span>
                                              <span className="text-gray-500 text-[10px] font-semibold truncate block">{role.stakeholderName || "Unassigned"}</span>
                                            </div>
                                          </div>
                                        ))
                                      ) : (
                                        <p className="text-gray-400 italic text-[10px] text-center py-2">No sponsors logged.</p>
                                      )}
                                    </div>
                                  </motion.div>

                                  {/* Resources */}
                                  <motion.div 
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.35, delay: 0.2 }}
                                    whileHover={{ y: -3 }}
                                    className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-4 flex flex-col shadow-sm hover:shadow-md transition-all duration-300 flex-1 min-h-[167px]"
                                  >
                                    <div className="flex items-center gap-2 mb-3 border-b border-gray-100 pb-2.5">
                                      <div className="p-1.5 rounded-lg bg-orange-50 text-[#C66B3D] shrink-0">
                                        <Wrench className="w-4 h-4" />
                                      </div>
                                      <div>
                                        <h3 className="font-extrabold text-[11px] text-gray-900 uppercase tracking-wide">Resources</h3>
                                        <p className="text-[9px] text-gray-400">Who will manage/deliver?</p>
                                      </div>
                                    </div>
                                    <div className="text-xs text-gray-700 space-y-2 flex-1 overflow-y-auto max-h-[110px] pr-1">
                                      {resourceRoles.length > 0 ? (
                                        resourceRoles.map((role: any, i: number) => (
                                          <div key={i} className="bg-gradient-to-r from-orange-50/5 to-white p-2.5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2.5">
                                            <div className="w-6 h-6 rounded-full bg-orange-50 text-orange-700 flex items-center justify-center font-bold text-[9px] shrink-0 border border-orange-100">
                                              {(role.stakeholderName || "R").charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                              <span className="font-extrabold block text-gray-800 text-[9px] uppercase tracking-wider truncate">{role.role}</span>
                                              <span className="text-gray-500 text-[10px] font-semibold truncate block">{role.stakeholderName || "Unassigned"}</span>
                                            </div>
                                          </div>
                                        ))
                                      ) : (
                                        <p className="text-gray-400 italic text-[10px] text-center py-2">No resources logged.</p>
                                      )}
                                    </div>
                                  </motion.div>
                                </div>

                                {/* Stakeholders */}
                                <motion.div 
                                  initial={{ opacity: 0, y: 12 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.35, delay: 0.25 }}
                                  whileHover={{ y: -3 }}
                                  className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-5 flex flex-col shadow-sm hover:shadow-md transition-all duration-300 min-h-[350px]"
                                >
                                  <div className="flex items-center gap-2.5 mb-4 border-b border-gray-100 pb-3">
                                    <div className="p-2 rounded-xl bg-orange-50 text-[#C66B3D] shrink-0">
                                      <Users className="w-4.5 h-4.5" />
                                    </div>
                                    <div>
                                      <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wide">Stakeholders</h3>
                                      <p className="text-[10px] text-gray-400">Who is affected?</p>
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-700 flex-1 overflow-y-auto max-h-[260px] space-y-2 pr-1">
                                    {stakeholdersList.length > 0 ? (
                                      stakeholdersList.map((st: any, i: number) => (
                                        <div key={i} className="bg-gradient-to-r from-orange-50/5 to-white p-3 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-1">
                                          <span className="font-extrabold text-orange-850 text-[9px] uppercase tracking-wider">{st.role || "Stakeholder"}</span>
                                          <p className="text-gray-700 font-semibold text-[11px] leading-relaxed">{st.stakeholderName}</p>
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-gray-400 italic text-center py-8">No stakeholders logged.</p>
                                    )}
                                  </div>
                                </motion.div>
                              </div>
                            </div>

                            {/* COLUMN 3: CREATION */}
                            <div className="lg:col-span-4 flex flex-col gap-4">
                              <div className="bg-gradient-to-r from-[#C66B3D] to-[#d47948] text-[#FAF3E5] font-extrabold text-center py-2 px-3 text-[11px] rounded-xl uppercase tracking-widest shadow-sm select-none border border-[#C66B3D]/20">
                                Creation
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                                {/* Deliverables */}
                                <motion.div 
                                  initial={{ opacity: 0, y: 12 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.35, delay: 0.3 }}
                                  whileHover={{ y: -3 }}
                                  className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-5 flex flex-col shadow-sm hover:shadow-md transition-all duration-300 min-h-[350px]"
                                >
                                  <div className="flex items-center gap-2.5 mb-4 border-b border-gray-100 pb-3">
                                    <div className="p-2 rounded-xl bg-orange-50 text-[#C66B3D] shrink-0">
                                      <Target className="w-4.5 h-4.5" />
                                    </div>
                                    <div>
                                      <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wide">Deliverables</h3>
                                      <p className="text-[10px] text-gray-400">What will it deliver?</p>
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-750 flex-1 overflow-y-auto max-h-[260px] space-y-3.5 pr-1">
                                    {successFactorsList.length > 0 ? (
                                      successFactorsList.map((sf: any, i: number) => (
                                        <div key={i} className="bg-gradient-to-br from-orange-50/5 to-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-2">
                                          <div className="flex items-center justify-between">
                                            <span className="font-extrabold text-[#2C1810] text-[9px] uppercase tracking-wider">CSF #{i + 1}</span>
                                            {sf.trl && (
                                              <span className="px-2 py-0.5 bg-orange-50 text-orange-700 border border-orange-100 rounded text-[9px] font-bold">
                                                TRL {sf.trl}
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-gray-700 text-[11px] leading-relaxed font-semibold">{sf.csf}</p>
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-gray-400 italic text-center py-8">No success factors logged.</p>
                                    )}
                                  </div>
                                </motion.div>

                                <div className="flex flex-col gap-4 h-full">
                                  {/* Plan */}
                                  <motion.div 
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.35, delay: 0.35 }}
                                    whileHover={{ y: -3 }}
                                    className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-4 flex flex-col shadow-sm hover:shadow-md transition-all duration-300 flex-1 min-h-[167px]"
                                  >
                                    <div className="flex items-center gap-2 mb-3 border-b border-gray-100 pb-2.5">
                                      <div className="p-1.5 rounded-lg bg-orange-50 text-[#C66B3D] shrink-0">
                                        <Lightbulb className="w-4 h-4" />
                                      </div>
                                      <div>
                                        <h3 className="font-extrabold text-[11px] text-gray-900 uppercase tracking-wide">Plan</h3>
                                        <p className="text-[9px] text-gray-400">How / when?</p>
                                      </div>
                                    </div>
                                    <div className="text-xs text-gray-700 flex-1 overflow-y-auto max-h-[110px] space-y-2 pr-1">
                                      {(canvasVersion.timeline?.startDate || canvasVersion.timeline?.endDate) && (
                                        <div className="bg-gradient-to-r from-orange-50/5 to-white p-2.5 rounded-xl border border-gray-100 shadow-sm">
                                          <span className="text-[9px] text-gray-400 font-bold block mb-0.5 uppercase tracking-wider">Timeline</span>
                                          <p className="font-extrabold text-[#2C1810] text-[10px] leading-tight">
                                            {canvasVersion.timeline.startDate ? new Date(canvasVersion.timeline.startDate).toLocaleDateString() : "TBD"} - {canvasVersion.timeline.endDate ? new Date(canvasVersion.timeline.endDate).toLocaleDateString() : "TBD"}
                                          </p>
                                        </div>
                                      )}
                                      {canvasVersion.timeline?.milestones?.length > 0 ? (
                                        <div className="bg-gradient-to-r from-orange-50/5 to-white p-2.5 rounded-xl border border-gray-100 shadow-sm">
                                          <span className="text-[9px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">Milestones</span>
                                          <ul className="space-y-1 list-disc list-inside text-[10px] leading-relaxed text-gray-650 font-semibold">
                                            {canvasVersion.timeline.milestones.slice(0, 2).map((m: any, idx: number) => (
                                              <li key={idx} className="truncate" title={m.title}>
                                                {m.title}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      ) : (
                                        <p className="text-gray-400 italic text-[10px] text-center py-2">No milestones.</p>
                                      )}
                                    </div>
                                  </motion.div>

                                  {/* Risks (Renamed from Change!) */}
                                  <motion.div 
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.35, delay: 0.4 }}
                                    whileHover={{ y: -3 }}
                                    className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-4 flex flex-col shadow-sm hover:shadow-md transition-all duration-300 flex-1 min-h-[167px]"
                                  >
                                    <div className="flex items-center gap-2 mb-3 border-b border-gray-100 pb-2.5">
                                      <div className="p-1.5 rounded-lg bg-orange-50 text-[#C66B3D] shrink-0">
                                        <AlertTriangle className="w-4 h-4" />
                                      </div>
                                      <div>
                                        <h3 className="font-extrabold text-[11px] text-gray-900 uppercase tracking-wide">Risks</h3>
                                        <p className="text-[9px] text-gray-400">Manage risks?</p>
                                      </div>
                                    </div>
                                    <div className="text-xs text-gray-750 flex-1 overflow-y-auto max-h-[110px] pr-1">
                                      {canvasVersion.risksAndAssumptions ? (
                                        <p className="bg-orange-50/15 p-2.5 rounded-xl border border-[#FAF3E5] shadow-sm leading-relaxed text-[11px] font-semibold text-gray-700">
                                          {canvasVersion.risksAndAssumptions}
                                        </p>
                                      ) : (
                                        <p className="text-gray-400 italic text-[10px] text-center py-2">No risks logged.</p>
                                      )}
                                    </div>
                                  </motion.div>
                                </div>
                              </div>
                            </div>

                          </div>

                          {/* BOTTOM ROW: INVESTMENT & BENEFITS */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                            {/* Investment */}
                            <motion.div 
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.35, delay: 0.45 }}
                              whileHover={{ y: -3 }}
                              className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-5 hover:shadow-md transition-all duration-300 flex flex-col min-h-[130px] shadow-sm"
                            >
                              <div className="flex items-center gap-2.5 mb-2.5 border-b border-gray-100 pb-2">
                                <div className="p-2 rounded-xl bg-orange-50 text-[#C66B3D] shrink-0">
                                  <Coins className="w-4.5 h-4.5" />
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wide">Investment</h3>
                                  <p className="text-[10px] text-gray-400">How much will the project cost?</p>
                                </div>
                              </div>
                              <div className="flex-1 flex items-center justify-start mt-2">
                                <div>
                                  <span className="text-3xl font-black text-[#2C1810]">
                                    {totalBudget > 0 ? `₹${totalBudget.toLocaleString()}` : "Budget TBD"}
                                  </span>
                                  <p className="text-[11px] text-gray-400 mt-1 font-semibold">Sum of projected budgets from successive deliverables</p>
                                </div>
                              </div>
                            </motion.div>

                            {/* Benefits */}
                            <motion.div 
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.35, delay: 0.5 }}
                              whileHover={{ y: -3 }}
                              className="bg-white border border-[#8B5A2B]/10 hover:border-[#C66B3D]/30 rounded-2xl p-5 hover:shadow-md transition-all duration-300 flex flex-col min-h-[130px] shadow-sm"
                            >
                              <div className="flex items-center gap-2.5 mb-2.5 border-b border-gray-100 pb-2">
                                <div className="p-2 rounded-xl bg-orange-50 text-[#C66B3D] shrink-0">
                                  <TrendingUp className="w-4.5 h-4.5" />
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wide">Benefits</h3>
                                  <p className="text-[10px] text-gray-400">What benefits / impact will it generate?</p>
                                </div>
                              </div>
                              <div className="flex-1 overflow-y-auto max-h-[85px] text-xs text-gray-700 mt-2 pr-1">
                                {benefitsList.length > 0 ? (
                                  <ul className="list-disc list-inside space-y-1.5 text-[11px] leading-relaxed font-semibold">
                                    {benefitsList.slice(0, 3).map((benefit: string, idx: number) => (
                                      <li key={idx} className="truncate text-gray-750" title={benefit}>
                                        {benefit}
                                      </li>
                                    ))}
                                    {benefitsList.length > 3 && (
                                      <li className="text-gray-400 text-[10px] list-none font-bold mt-1">
                                        +{benefitsList.length - 3} more outcomes logged
                                      </li>
                                    )}
                                  </ul>
                                ) : successFactorsList.length > 0 ? (
                                  <ul className="list-disc list-inside space-y-1.5 text-[11px] leading-relaxed font-semibold">
                                    {successFactorsList.slice(0, 3).map((sf: any, idx: number) => (
                                      <li key={idx} className="truncate text-gray-750" title={sf.csf}>
                                        {sf.csf}
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-gray-400 italic text-[11px] mt-1 text-center py-2">No success criteria logged.</p>
                                )}
                              </div>
                            </motion.div>
                          </div>

                        </div>
                      );
                    })()}
                  </motion.div>
                )}

              {/* Tab 2: Charter Approvals */}
              {activeTab === "charter" && (
                <motion.div
                  key="charter"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                >
                  {charterState.isLoading && charterState.versions.length === 0 ? (
                    <TableSkeleton />
                  ) : (
                    <MentorCharterWorkspace
                      projectName={currentProject?.projectTitle || "Project"}
                      versions={charterState.versions}
                      displayVersion={viewingVersion}
                      onViewVersion={handleViewVersion}
                      onReviewDecision={handleReviewDecision}
                      isLoading={charterState.isLoading}
                      colors={colors}
                    />
                  )}
                </motion.div>
              )}

              {/* Tab 3: Team Members */}
              {activeTab === "members" && (
                <motion.div
                  key="members"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                >
                  {loadingMembers ? (
                    <TeamMemberSkeleton />
                  ) : members.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
                      <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-sm font-bold text-gray-500">No members found in this project.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {members.map((member, idx) => {
                        const name = member.fullName || member.name || member.username || "Team Member";
                        const role = member.role || member.projectRole || "Member";
                        const email = member.email || "";
                        const username = member.username || "";
                        const initials = name.split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2);
                        
                        return (
                          <motion.div
                            key={member.id || member.userId || idx}
                            whileHover={{ y: -4 }}
                            className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm flex items-start gap-4"
                          >
                            <div className="w-12 h-12 rounded-2xl bg-[#C66B3D]/10 text-[#C66B3D] flex items-center justify-center font-bold text-base">
                              {initials || "M"}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-gray-900 truncate">{name}</h4>
                              <p className="text-xs text-orange-600 font-semibold mt-0.5">{role}</p>
                              {username && (
                                <p className="text-[10px] text-gray-400 mt-1">@{username}</p>
                              )}
                              {email && (
                                <a 
                                  href={`mailto:${email}`}
                                  className="mt-3 flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-800 transition-colors"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                  <span className="truncate">{email}</span>
                                </a>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          ) : (
            <OverviewTab colors={colors} projects={filteredProjects} isLoading={loading} refreshProjects={refresh} />
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MentorDashboardContent;
