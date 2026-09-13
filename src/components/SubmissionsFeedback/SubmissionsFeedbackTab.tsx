import React, { useState, useEffect } from 'react';
import { EventService } from '@/services/event.service';
import { toast } from 'react-hot-toast';
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  MessageSquare,
  Send,
  Download,
  History,
  Image as ImageIcon,
  Presentation,
  BookOpen,
  Lock,
  Award,
  X,
  Loader2,
  FileCheck,
  Trash2,
  Eye,
  ExternalLink,
  FileText
} from 'lucide-react';
import { subscribeRealtimeEvent } from '@/utils/realtimeSync';

interface SubmissionsFeedbackTabProps {
  eventId?: string;
  teamId: string;
  teamName?: string;
  isLeader: boolean;
  isMentor?: boolean;
  currentUser?: any;
}

interface SubmissionItem {
  id: string;
  event_id: string;
  team_id: string;
  submission_type: 'idea_ppt' | 'research_notes' | 'poc_image';
  title: string;
  description?: string;
  current_version: number;
  status: 'submitted' | 'under_review' | 'revision_requested' | 'accepted';
  is_moved_to_evaluation: boolean;
  file_url: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  submitted_by: string;
  versions: Array<{
    version: number;
    file_url: string;
    file_name: string;
    file_size: number;
    notes?: string;
    submitted_at: string;
    submitted_by: string;
  }>;
  TeamSubmissionFeedbacks?: Array<{
    id: string;
    submission_id: string;
    version: number;
    mentor_id: string;
    mentor_name: string;
    mentor_type: string;
    action: 'recommend_revision' | 'accept' | 'comment';
    feedback_text: string;
    qna_thread: Array<{
      id: string;
      sender_id: string;
      sender_name: string;
      sender_role: string;
      message: string;
      created_at: string;
    }>;
    created_at: string;
  }>;
  created_at: string;
  updated_at: string;
}

const CATEGORY_CONFIG = {
  idea_ppt: {
    type: 'idea_ppt' as const,
    title: '1. Idea Presentation PPT',
    description: 'Pitch deck, executive overview slides, or presentation slides for your project idea.',
    allowedExts: ['.ppt', '.pptx', '.pdf', '.doc', '.docx'],
    maxSizeBytes: 5 * 1024 * 1024,
    maxSizeLabel: '5 MB',
    icon: Presentation,
    color: 'emerald',
    isEvaluatedPpt: true,
  },
  research_notes: {
    type: 'research_notes' as const,
    title: '2. Research & Technical Notes',
    description: 'Literature review, system architecture notes, benchmarking data, or feasibility studies.',
    allowedExts: ['.doc', '.docx', '.pdf'],
    maxSizeBytes: 5 * 1024 * 1024,
    maxSizeLabel: '5 MB',
    icon: BookOpen,
    color: 'blue',
    isEvaluatedPpt: false,
  },
  poc_image: {
    type: 'poc_image' as const,
    title: '3. Proof of Concept / Prototype Image',
    description: 'Hardware schematics, high-fidelity UI mockup, breadboard setup, or simulation screenshot.',
    allowedExts: ['.jpg', '.jpeg', '.png'],
    maxSizeBytes: 500 * 1024,
    maxSizeLabel: '500 KB',
    icon: ImageIcon,
    color: 'amber',
    isEvaluatedPpt: false,
  },
};

export const SubmissionsFeedbackTab: React.FC<SubmissionsFeedbackTabProps> = ({
  eventId,
  teamId,
  teamName = 'Team',
  isLeader,
  isMentor = false,
  currentUser: _currentUser,
}) => {
  const [submissions, setSubmissions] = useState<Record<string, SubmissionItem | null>>({
    idea_ppt: null,
    research_notes: null,
    poc_image: null,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [uploadingCategory, setUploadingCategory] = useState<string | null>(null);
  const [activeDeliverableTab, setActiveDeliverableTab] = useState<'idea_ppt' | 'research_notes' | 'poc_image'>('idea_ppt');

  // Upload Modal State
  const [activeUploadCategory, setActiveUploadCategory] = useState<'idea_ppt' | 'research_notes' | 'poc_image' | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [revisionNotes, setRevisionNotes] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);

  // Mentor Feedback Action Modal State
  const [mentorReviewModal, setMentorReviewModal] = useState<{
    submission: SubmissionItem;
    action: 'recommend_revision' | 'accept';
  } | null>(null);
  const [mentorFeedbackText, setMentorFeedbackText] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);


  // In-App Document / Image Preview Modal State
  const [previewModal, setPreviewModal] = useState<{
    url: string;
    fileName: string;
    version?: number;
  } | null>(null);

  // Confirm Delete Modal State
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    submission: SubmissionItem;
    versionNumber: number;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Q&A Comment Input State per Feedback ID
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [sendingCommentMap, setSendingCommentMap] = useState<Record<string, boolean>>({});

  // Fetch Submissions
  const fetchSubmissions = async () => {
    if (!eventId || !teamId) return;
    try {
      const data = await EventService.getTeamSubmissions(eventId, teamId);
      const mapped: Record<string, SubmissionItem | null> = {
        idea_ppt: null,
        research_notes: null,
        poc_image: null,
      };
      if (Array.isArray(data)) {
        data.forEach((sub: SubmissionItem) => {
          if (sub.submission_type) {
            mapped[sub.submission_type] = sub;
          }
        });
      }
      setSubmissions(mapped);
    } catch (err: any) {
      console.warn('Failed to load team submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  // Delete Submission Handler (Leader only, before review)
  const handleDeleteSubmission = async () => {
    if (!eventId || !teamId || !deleteConfirmModal?.submission?.id) return;
    setIsDeleting(true);
    try {
      const res = await EventService.deleteTeamSubmission(eventId, teamId, deleteConfirmModal.submission.id);
      toast.success(res?.message || 'Deliverable submission deleted successfully.');
      setDeleteConfirmModal(null);
      await fetchSubmissions();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to delete submission');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [eventId, teamId]);

  // Real-time synchronization
  useEffect(() => {
    if (!eventId) return;
    const unsub = subscribeRealtimeEvent((event) => {
      if (
        (event.type === 'TEAM_SUBMISSION_UPDATED' ||
          event.type === 'TEAM_SUBMISSION_FEEDBACK' ||
          event.type === 'TEAM_FEEDBACK_COMMENT' ||
          event.type === 'TEAM_SUBMISSION_DELETED' ||
          event.type === 'TEAM_SUBMISSION_ROLLED_BACK') &&
        (event.payload?.teamId === teamId || (event as any).teamId === teamId)
      ) {
        fetchSubmissions();
      }
    });
    return () => unsub();
  }, [eventId, teamId]);

  // Handle File Selection with Strict Validation
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    category: 'idea_ppt' | 'research_notes' | 'poc_image'
  ) => {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const config = CATEGORY_CONFIG[category];
    const fileName = file.name.toLowerCase();
    const hasValidExt = config.allowedExts.some((ext) => fileName.endsWith(ext));

    if (!hasValidExt) {
      const err = `Invalid file format for ${config.title}. Only ${config.allowedExts.join(', ')} files are allowed.`;
      setFileError(err);
      toast.error(err);
      setSelectedFile(null);
      e.target.value = '';
      return;
    }

    if (file.size > config.maxSizeBytes) {
      const err = `File size exceeds the limit of ${config.maxSizeLabel} (Selected: ${(file.size / (1024 * 1024)).toFixed(2)} MB).`;
      setFileError(err);
      toast.error(err);
      setSelectedFile(null);
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  // Submit / Revise Deliverable
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUploadCategory || !selectedFile) {
      toast.error('Please choose a file to upload.');
      return;
    }
    if (!eventId || !teamId) {
      toast.error('Event or Team identification missing.');
      return;
    }

    const config = CATEGORY_CONFIG[activeUploadCategory];
    const existing = submissions[activeUploadCategory];
    const isRevision = Boolean(existing);

    const formData = new FormData();
    formData.append('submission_type', activeUploadCategory);
    formData.append('title', uploadTitle.trim() || config.title);
    formData.append('description', uploadDescription.trim());
    if (isRevision) {
      formData.append('revision_notes', revisionNotes.trim() || `Revised upload version ${(existing?.current_version || 1) + 1}`);
    }
    formData.append('file', selectedFile);

    setUploadingCategory(activeUploadCategory);
    try {
      await EventService.uploadTeamSubmission(eventId, teamId, formData);
      toast.success(
        isRevision
          ? `Version ${(existing?.current_version || 1) + 1} uploaded successfully!`
          : `${config.title} uploaded successfully!`
      );
      setActiveUploadCategory(null);
      setSelectedFile(null);
      setUploadTitle('');
      setUploadDescription('');
      setRevisionNotes('');
      setFileError(null);
      fetchSubmissions();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to upload submission');
    } finally {
      setUploadingCategory(null);
    }
  };

  // Mentor Feedback Action Submission
  const handleMentorReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorReviewModal || !mentorFeedbackText.trim()) {
      toast.error('Feedback comment is required.');
      return;
    }
    if (!eventId || !teamId) {
      toast.error('Event or Team identification missing.');
      return;
    }

    setIsSubmittingFeedback(true);
    try {
      await EventService.submitSubmissionFeedback(
        eventId,
        teamId,
        mentorReviewModal.submission.id,
        {
          action: mentorReviewModal.action,
          feedback_text: mentorFeedbackText.trim(),
        }
      );

      toast.success(
        mentorReviewModal.action === 'accept'
          ? 'Submission accepted! It is now eligible for evaluator review.'
          : 'Revision requested. The team leader has been notified to submit the next version.'
      );

      setMentorReviewModal(null);
      setMentorFeedbackText('');
      fetchSubmissions();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to submit mentor evaluation');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // Send Feedback Comment in Q&A Thread
  const handleSendComment = async (submissionId: string, feedbackId: string) => {
    const text = (commentInputs[feedbackId] || '').trim();
    if (!text) return;
    if (!eventId || !teamId) {
      toast.error('Event or Team identification missing.');
      return;
    }

    setSendingCommentMap((prev) => ({ ...prev, [feedbackId]: true }));
    try {
      await EventService.addFeedbackQnAComment(eventId, teamId, submissionId, feedbackId, text);
      setCommentInputs((prev) => ({ ...prev, [feedbackId]: '' }));
      fetchSubmissions();
      toast.success('Reply posted to feedback thread');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to post reply');
    } finally {
      setSendingCommentMap((prev) => ({ ...prev, [feedbackId]: false }));
    }
  };

  const getStatusBadge = (sub: SubmissionItem | null) => {
    if (!sub) {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-stone-100 text-stone-600 border border-stone-300">
          Not Uploaded
        </span>
      );
    }
    if (sub.status === 'accepted') {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
          <span>Reviewed & Endorsed</span>
        </span>
      );
    }
    if (sub.status === 'revision_requested') {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
          <span>Revision Recommended</span>
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-900 border border-blue-300 flex items-center gap-1">
        <Clock className="w-3.5 h-3.5 text-blue-700" />
        <span>Submitted & Active</span>
      </span>
    );
  };

  if (loading) {
    return (
      <div className="w-full bg-white border-2 border-[#E8DFD1] p-12 rounded-3xl shadow-sm flex flex-col items-center justify-center space-y-3 min-h-[300px]">
        <Loader2 className="w-8 h-8 text-[#1B4332] animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-[#1B4332]/70">
          Loading deliverables & mentor reviews...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* ══════════ BANNER & PROTOCOL NOTICE ══════════ */}
      <div className="bg-white border-2 border-[#E8DFD1] p-6 rounded-3xl shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="px-3 py-0.5 rounded-full bg-[#1B4332] text-white text-[10px] font-black uppercase tracking-wider">
                Deliverables & Submissions Hub
              </span>
              <span className="text-xs font-mono font-bold text-stone-500 bg-[#FAF6F0] px-2.5 py-0.5 rounded-lg border border-stone-200">
                {teamName}
              </span>
              {isLeader && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase">
                  Leader: Upload Authorized
                </span>
              )}
              {!isLeader && !isMentor && (
                <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200 text-[10px] font-bold uppercase">
                  Member: Read-Only & Q&A Active
                </span>
              )}
              {isMentor && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase">
                  Mentor: Advisory Review Active
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
              Project Deliverables, Version Control & Mentor Review
            </h2>
            <p className="text-xs text-stone-600 font-medium max-w-3xl mt-1 leading-relaxed">
              Upload your hackathon deliverables across the 3 mandatory channels. Once the team leader submits, your presentation is immediately active for evaluation. Mentors provide advisory feedback; when the leader uploads a new version, that version immediately becomes the active submission for evaluation.
            </p>
          </div>
        </div>

        {/* ══════════ DELIVERABLE SUB-TABS SELECTOR ══════════ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {(['idea_ppt', 'research_notes', 'poc_image'] as const).map((catKey) => {
            const cfg = CATEGORY_CONFIG[catKey];
            const sub = submissions[catKey];
            const Icon = cfg.icon;
            const isActive = activeDeliverableTab === catKey;

            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setActiveDeliverableTab(catKey)}
                className={`p-4 rounded-2xl text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 border-2 ${
                  isActive
                    ? 'bg-white border-[#1B4332] shadow-sm ring-1 ring-[#1B4332]/20'
                    : 'bg-[#FAF8F5] border-[#E8DFD1] hover:bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-[#1B4332] text-white shadow-2xs'
                          : 'bg-white border border-[#D8CFBC] text-stone-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className={`text-xs font-black block ${isActive ? 'text-stone-900' : 'text-stone-700'}`}>
                        {cfg.title}
                      </span>
                      <span className="text-[10px] text-stone-400 font-medium">
                        {cfg.maxSizeLabel} max • {cfg.allowedExts.join(', ')}
                      </span>
                    </div>
                  </div>
                  {sub && (
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-black bg-stone-900 text-white shrink-0">
                      v{sub.current_version}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between w-full pt-2 border-t border-stone-100">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-[#1B4332]' : 'text-stone-400'}`}>
                    {isActive ? '● Active Channel' : 'Click to View'}
                  </span>
                  <div>{getStatusBadge(sub)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ══════════ ACTIVE DELIVERABLE CHANNEL CARD ══════════ */}
      {(() => {
        const catKey = activeDeliverableTab;
        const config = CATEGORY_CONFIG[catKey];
        const sub = submissions[catKey];
        const Icon = config.icon;
        const isAccepted = sub?.status === 'accepted';
        const isRevisionRequested = sub?.status === 'revision_requested';
        const feedbacks = sub?.TeamSubmissionFeedbacks || [];

        return (
          <div key={catKey} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start transition-all">
            {/* ══════════ LEFT COLUMN: DELIVERABLE & VERSION CONTROL (lg:col-span-6) ══════════ */}
            <div className="lg:col-span-6 bg-white border-2 border-[#E8DFD1] rounded-3xl shadow-sm p-5 sm:p-7 space-y-6">
              {/* Top Deliverable Header */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] flex items-center justify-center text-[#1B4332] shrink-0 shadow-2xs">
                      <Icon className="w-5 h-5 text-[#1B4332]" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-stone-900 leading-snug">{config.title}</h3>
                      <span className="text-[11px] text-stone-500 font-semibold block">
                        Limit: {config.maxSizeLabel} • Formats: {config.allowedExts.join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {getStatusBadge(sub)}
                    {sub && (
                      <span className="px-2.5 py-1 rounded-xl text-xs font-mono font-black bg-stone-900 text-white shadow-2xs">
                        v{sub.current_version}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-stone-600 font-medium leading-relaxed">{config.description}</p>
              </div>

              {/* Active Deliverable File Details Card */}
              {sub ? (
                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileCheck className="w-5 h-5 text-[#1B4332] shrink-0" />
                      <span className="text-sm font-black text-stone-900 truncate" title={sub.file_name}>
                        {sub.file_name}
                      </span>
                    </div>
                    <span className="text-xs text-stone-500 font-mono font-bold shrink-0 bg-white px-2.5 py-1 rounded-lg border border-[#E8DFD1]">
                      {(sub.file_size / 1024).toFixed(0)} KB
                    </span>
                  </div>

                  {sub.description && (
                    <p className="text-xs text-stone-700 italic bg-white p-3 rounded-xl border border-stone-200">
                      "{sub.description}"
                    </p>
                  )}

                  {/* Actions: View, Download, and Leader Delete (Before Review) */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/80 flex-wrap text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewModal({
                            url: sub.file_url,
                            fileName: sub.file_name,
                            version: sub.current_version,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D8CFBC] hover:bg-stone-50 text-[#1B4332] font-black shadow-2xs transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>

                      <a
                        href={sub.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D8CFBC] hover:bg-stone-50 text-stone-700 font-bold shadow-2xs transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download (v{sub.current_version})</span>
                      </a>
                    </div>

                    {isLeader && sub.status !== 'accepted' && feedbacks.filter((fb) => Number(fb.version) === Number(sub.current_version)).length === 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteConfirmModal({
                            submission: sub,
                            versionNumber: sub.current_version,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-black hover:bg-rose-100 transition-all cursor-pointer"
                        title="Delete this submission before mentor review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-stone-400 font-semibold pt-1">
                    <span>Uploaded on {new Date(sub.updated_at || sub.created_at).toLocaleDateString()}</span>
                    {config.isEvaluatedPpt && sub.is_moved_to_evaluation && (
                      <span className="text-purple-800 font-black flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-purple-700" />
                        <span>In Official Evaluator Queue</span>
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D8CFBC] text-center space-y-2">
                  <Upload className="w-8 h-8 text-stone-350 mx-auto" />
                  <h4 className="text-sm font-black text-stone-800">No deliverable uploaded yet</h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    The designated Team Leader can upload the official deliverable for this channel below.
                  </p>
                </div>
              )}

              {/* Leader Upload / Revise Button */}
              {isLeader && (
                <div className="pt-1">
                  {!sub ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveUploadCategory(catKey);
                        setUploadTitle(config.title);
                        setSelectedFile(null);
                        setFileError(null);
                      }}
                      className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Deliverable</span>
                    </button>
                  ) : (
                    <div className="space-y-2">
                      {isAccepted && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-xs font-bold text-emerald-800 flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>v{sub.current_version} Endorsed by Mentor. Leader can still upload newer version if desired.</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveUploadCategory(catKey);
                          setUploadTitle(sub.title || config.title);
                          setSelectedFile(null);
                          setFileError(null);
                          setRevisionNotes('');
                        }}
                        className={`w-full py-3 rounded-xl text-xs font-black uppercase tracking-wider shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          isRevisionRequested
                            ? 'bg-amber-600 hover:bg-amber-700 text-white'
                            : 'bg-stone-900 hover:bg-stone-800 text-white'
                        }`}
                      >
                        <Upload className="w-4 h-4" />
                        <span>
                          {isRevisionRequested
                            ? `Upload Requested Revision (v${sub.current_version + 1})`
                            : `Upload New Version (v${sub.current_version + 1})`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!isLeader && !isMentor && (
                <div className="p-3 rounded-xl bg-stone-100 border border-stone-200 text-center text-xs font-bold text-stone-600 flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4 text-stone-500" />
                  <span>Uploads reserved for Team Leader.</span>
                </div>
              )}

              {/* Version Control History Stack */}
              <div className="pt-3 border-t border-stone-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-stone-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <History className="w-4 h-4 text-[#1B4332]" />
                    <span>Version Control Stack</span>
                  </h4>
                  <span className="text-[10px] font-bold text-stone-400">
                    {sub ? `${1 + (sub.versions?.length || 0)} Total Version(s)` : '0 Versions'}
                  </span>
                </div>

                {sub && Array.isArray(sub.versions) && sub.versions.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {/* Current Active Version Card */}
                    <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-[#1B4332] text-white font-mono font-black text-[10px] shrink-0">
                          v{sub.current_version}
                        </span>
                        <span className="font-black text-stone-900 truncate" title={sub.file_name}>
                          {sub.file_name}
                        </span>
                        <span className="text-[9px] font-bold text-emerald-800 uppercase px-1.5 py-0.5 rounded bg-white border border-emerald-300 shrink-0">
                          Current
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewModal({
                              url: sub.file_url,
                              fileName: sub.file_name,
                              version: sub.current_version,
                            })
                          }
                          className="p-1.5 rounded-lg bg-white hover:bg-stone-100 text-[#1B4332] border border-stone-200 transition-all cursor-pointer"
                          title="View File"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={sub.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-white hover:bg-stone-100 text-[#1B4332] border border-stone-200 transition-all"
                          title="Download File"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* Historical Revisions */}
                    {sub.versions.map((ver: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="px-2 py-0.5 rounded-md bg-stone-200 text-stone-700 font-mono font-bold text-[10px] shrink-0">
                            v{ver.version}
                          </span>
                          <span className="text-stone-700 truncate font-medium" title={ver.file_name}>
                            {ver.file_name}
                          </span>
                          <span className="text-[9px] text-stone-400 shrink-0 font-medium">
                            {new Date(ver.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewModal({
                                url: ver.file_url,
                                fileName: ver.file_name,
                                version: ver.version,
                              })
                            }
                            className="p-1.5 rounded-lg bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 transition-all cursor-pointer"
                            title="View Historical Version"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={ver.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 transition-all"
                            title="Download Historical Version"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200 text-[11px] text-stone-500 font-medium italic text-center">
                    {sub
                      ? 'Current file is Version 1 (Initial Release). Prior revisions will be archived here.'
                      : 'No revisions logged yet.'}
                  </div>
                )}
              </div>
            </div>

            {/* ══════════ RIGHT COLUMN: MENTOR FEEDBACK & DISCUSSION THREADS (lg:col-span-6) ══════════ */}
            <div className="lg:col-span-6 bg-white border-2 border-[#E8DFD1] rounded-3xl shadow-sm p-5 sm:p-7 space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#1B4332] flex items-center justify-center border border-emerald-200 shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-stone-900 leading-snug">
                      Mentor Feedback & Discussion Threads
                    </h3>
                    <p className="text-[11px] text-stone-500 font-medium">
                      Multi-mentor advisory reviews and student Q&A threads
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-black bg-stone-100 text-stone-700 shrink-0">
                  {feedbacks.length} Review{feedbacks.length === 1 ? '' : 's'}
                </span>
              </div>

              {/* Mentor Review Controls (Visible to Mentor Only) */}
              {isMentor && sub && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-900 block">
                    Mentor Advisory Review (v{sub.current_version})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMentorReviewModal({ submission: sub, action: 'recommend_revision' });
                        setMentorFeedbackText('');
                      }}
                      className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <AlertCircle className="w-4 h-4" />
                      <span>Recommend Revision</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMentorReviewModal({ submission: sub, action: 'accept' });
                        setMentorFeedbackText('Submission reviewed and endorsed.');
                      }}
                      className="py-2.5 px-4 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Endorse Deliverable</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Feedback Feed & Threaded Discussion */}
              {feedbacks.length > 0 ? (
                <div className="space-y-4 max-h-[620px] overflow-y-auto pr-1">
                  {feedbacks.map((fb) => (
                    <div
                      key={fb.id}
                      className={`p-4 rounded-2xl border text-xs space-y-3 transition-all ${
                        fb.action === 'accept'
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : fb.action === 'recommend_revision'
                          ? 'bg-amber-50/70 border-amber-200'
                          : 'bg-stone-50 border-stone-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-stone-900 text-sm">{fb.mentor_name}</span>
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-white border border-stone-200 text-stone-700">
                            {fb.mentor_type === 'industry_mentor' ? 'Industry Mentor' : 'Faculty Mentor'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-stone-500 bg-white px-2 py-0.5 rounded-md border border-stone-200">
                            v{fb.version}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                              fb.action === 'accept'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-600 text-white'
                            }`}
                          >
                            {fb.action === 'accept' ? 'Accepted' : 'Revision Recommended'}
                          </span>
                        </div>
                      </div>

                      <p className="text-stone-800 font-medium leading-relaxed bg-white/90 p-3.5 rounded-xl border border-stone-200/70 shadow-2xs">
                        "{fb.feedback_text}"
                      </p>

                      {/* Nested Q&A Thread */}
                      <div className="space-y-2 pt-1 border-t border-stone-200/60">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-stone-500">
                          <span>Discussion Thread ({Array.isArray(fb.qna_thread) ? fb.qna_thread.length : 0} replies)</span>
                          <span className="font-normal text-stone-400">
                            {new Date(fb.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        {Array.isArray(fb.qna_thread) && fb.qna_thread.length > 0 && (
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {fb.qna_thread.map((comment) => (
                              <div
                                key={comment.id}
                                className="p-2.5 rounded-xl bg-white border border-stone-200 text-xs space-y-1 shadow-2xs"
                              >
                                <div className="flex justify-between items-center text-[10px] text-stone-500">
                                  <span className="font-black text-stone-800">
                                    {comment.sender_name} <span className="font-normal text-stone-500">({comment.sender_role})</span>
                                  </span>
                                  <span>{new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <p className="text-stone-700 font-medium leading-normal">{comment.message}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Reply Input Box */}
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={commentInputs[fb.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({ ...prev, [fb.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && sub?.id) {
                                e.preventDefault();
                                handleSendComment(sub.id, fb.id);
                              }
                            }}
                            placeholder="Ask a clarifying question or reply..."
                            className="flex-1 px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332] shadow-2xs"
                          />
                          <button
                            type="button"
                            disabled={!commentInputs[fb.id]?.trim() || sendingCommentMap[fb.id] || !sub?.id}
                            onClick={() => {
                              if (sub?.id) {
                                handleSendComment(sub.id, fb.id);
                              }
                            }}
                            className="p-2.5 rounded-xl bg-[#1B4332] text-white hover:bg-[#123124] transition-all disabled:opacity-50 cursor-pointer shadow-xs"
                            title="Send reply"
                          >
                            {sendingCommentMap[fb.id] ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-14 px-6 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D8CFBC] text-center space-y-2">
                  <MessageSquare className="w-8 h-8 text-stone-350 mx-auto" />
                  <h4 className="text-sm font-black text-stone-800">Awaiting Mentor Review</h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
                    Assigned Faculty & Industry Mentors will review this deliverable and provide guidance, recommendations, or approvals here.
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ══════════ UPLOAD / REVISE MODAL (LEADER ONLY) ══════════ */}
      {activeUploadCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl border-2 border-[#E8DFD1] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-black text-stone-900">
                  {submissions[activeUploadCategory]
                    ? `Upload Revised Version (v${(submissions[activeUploadCategory]?.current_version || 1) + 1})`
                    : `Upload Deliverable: ${CATEGORY_CONFIG[activeUploadCategory].title}`}
                </h3>
                <p className="text-[11px] text-stone-500 font-medium">
                  {CATEGORY_CONFIG[activeUploadCategory].description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveUploadCategory(null);
                  setSelectedFile(null);
                  setFileError(null);
                }}
                className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-800 font-bold mb-1">Title / Milestone Name</label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Iteration 1 Architecture & Pitch"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F5] focus:bg-white text-stone-900 font-medium outline-none focus:border-[#1B4332]"
                />
              </div>

              {submissions[activeUploadCategory] && (
                <div>
                  <label className="block text-stone-800 font-bold mb-1">
                    Revision Notes (What changed since v{submissions[activeUploadCategory]?.current_version}?)
                  </label>
                  <textarea
                    rows={2}
                    value={revisionNotes}
                    onChange={(e) => setRevisionNotes(e.target.value)}
                    placeholder="e.g. Addressed mentor feedback regarding market size and API latency..."
                    className="w-full p-3 rounded-xl border border-stone-200 bg-[#FAF8F5] focus:bg-white text-stone-900 font-medium outline-none focus:border-[#1B4332] resize-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-stone-800 font-bold mb-1">
                  Select File ({CATEGORY_CONFIG[activeUploadCategory].allowedExts.join(', ')} • Max{' '}
                  {CATEGORY_CONFIG[activeUploadCategory].maxSizeLabel}) <span className="text-amber-700">*</span>
                </label>
                <input
                  type="file"
                  accept={CATEGORY_CONFIG[activeUploadCategory].allowedExts.join(',')}
                  onChange={(e) => handleFileChange(e, activeUploadCategory)}
                  className="w-full text-xs font-semibold text-stone-700 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#FAF6F0] file:text-[#1B4332] hover:file:bg-emerald-100 cursor-pointer"
                  required
                />
                {fileError && <p className="text-[11px] text-red-600 font-bold mt-1">{fileError}</p>}
                {selectedFile && !fileError && (
                  <p className="text-[11px] text-emerald-700 font-bold mt-1">
                    ✓ Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => {
                    setActiveUploadCategory(null);
                    setSelectedFile(null);
                    setFileError(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedFile || Boolean(fileError) || uploadingCategory === activeUploadCategory}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {uploadingCategory === activeUploadCategory ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Uploading Deliverable...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Confirm & Upload</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════ MENTOR REVIEW ACTION MODAL ══════════ */}
      {mentorReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl border-2 border-[#E8DFD1] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
                    mentorReviewModal.action === 'accept'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {mentorReviewModal.action === 'accept' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertCircle className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-black text-stone-900">
                    {mentorReviewModal.action === 'accept' ? 'Accept Deliverable' : 'Recommend Revision'}
                  </h3>
                  <p className="text-[11px] text-stone-500 font-medium">
                    Reviewing {mentorReviewModal.submission.title} (v{mentorReviewModal.submission.current_version})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMentorReviewModal(null)}
                className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMentorReviewSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-800 font-bold mb-1">
                  Mentor Evaluation Feedback <span className="text-amber-700">*</span>
                </label>
                <textarea
                  rows={4}
                  value={mentorFeedbackText}
                  onChange={(e) => setMentorFeedbackText(e.target.value)}
                  placeholder={
                    mentorReviewModal.action === 'accept'
                      ? 'Enter remarks for accepting this deliverable...'
                      : 'Detail the exact revisions required in the presentation or prototype before approval...'
                  }
                  className="w-full p-3.5 rounded-xl border border-stone-200 bg-[#FAF8F5] focus:bg-white text-stone-900 font-medium outline-none focus:border-[#1B4332] resize-none"
                  required
                />
              </div>

              {mentorReviewModal.action === 'accept' && mentorReviewModal.submission.submission_type === 'idea_ppt' && (
                <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 flex items-start gap-2">
                  <Award className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Advisory Endorsement:</strong> This presentation is already active in the evaluation queue. Your review and endorsement will be recorded for the team and event management.
                  </p>
                </div>
              )}

              {mentorReviewModal.action === 'recommend_revision' && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Advisory Revision Recommendation:</strong> The team will be notified of your feedback. When the leader uploads a revised version, version tracking will automatically increment to v{mentorReviewModal.submission.current_version + 1} and become the active evaluation submission.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setMentorReviewModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!mentorFeedbackText.trim() || isSubmittingFeedback}
                  className={`px-5 py-2.5 rounded-xl text-white text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 ${
                    mentorReviewModal.action === 'accept'
                      ? 'bg-[#1B4332] hover:bg-[#123124]'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {isSubmittingFeedback ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Feedback...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm {mentorReviewModal.action === 'accept' ? 'Endorsement' : 'Revision Recommendation'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════ FILE PREVIEW MODAL ══════════ */}
      {previewModal && (() => {
        const fileUrl = previewModal.url?.startsWith('http://') || previewModal.url?.startsWith('https://') || previewModal.url?.startsWith('blob:')
          ? previewModal.url
          : previewModal.url?.startsWith('/')
          ? previewModal.url
          : `/${previewModal.url}`;
        const fileName = previewModal.fileName || 'file';
        const ext = fileName.split('.').pop()?.toLowerCase() || '';
        const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext);
        const isPdf = ext === 'pdf';
        const isOfficeDoc = ['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx'].includes(ext);
        const isLocal = fileUrl.includes('localhost') || fileUrl.includes('127.0.0.1') || fileUrl.startsWith('/uploads');

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-5xl h-[88vh] bg-white rounded-3xl border-2 border-[#E8DFD1] shadow-2xl flex flex-col overflow-hidden">
              {/* Preview Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-[#FAF8F5]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#E8DFD1] flex items-center justify-center text-[#1B4332] shrink-0 shadow-2xs">
                    {isImage ? (
                      <ImageIcon className="w-4 h-4" />
                    ) : isPdf ? (
                      <FileCheck className="w-4 h-4" />
                    ) : (
                      <Presentation className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm sm:text-base font-black text-stone-900 truncate" title={fileName}>
                        {fileName}
                      </h3>
                      {previewModal.version && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-black bg-stone-900 text-white shrink-0">
                          v{previewModal.version}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 font-medium">Deliverable In-App Preview</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold shadow-2xs transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Open in Tab</span>
                  </a>
                  <a
                    href={fileUrl}
                    download={fileName}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-2xs transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewModal(null)}
                    className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Preview Body */}
              <div className="flex-1 overflow-auto bg-stone-100/70 p-4 flex items-center justify-center">
                {isImage ? (
                  <div className="max-w-full max-h-full flex items-center justify-center p-2">
                    <img
                      src={fileUrl}
                      alt={fileName}
                      className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-md border border-stone-200 bg-white"
                    />
                  </div>
                ) : isPdf ? (
                  <iframe
                    src={fileUrl}
                    title={fileName}
                    className="w-full h-full rounded-2xl border border-stone-200 bg-white shadow-xs"
                  />
                ) : isOfficeDoc ? (
                  !isLocal ? (
                    <iframe
                      src={`https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`}
                      title={fileName}
                      className="w-full h-full rounded-2xl border border-stone-200 bg-white shadow-xs"
                    />
                  ) : (
                    <div className="max-w-md w-full bg-white rounded-3xl border border-[#E8DFD1] p-8 text-center space-y-4 shadow-md">
                      <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 mx-auto">
                        <Presentation className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-black text-stone-900">{fileName}</h4>
                        <p className="text-xs text-stone-500 font-medium">
                          PowerPoint / Word Presentation File ({ext.toUpperCase()})
                        </p>
                      </div>
                      <p className="text-xs text-stone-600 bg-stone-50 p-3.5 rounded-xl border border-stone-200 leading-relaxed">
                        Direct in-browser embedded rendering for office files requires Microsoft PowerPoint or Keynote. Click below to download and view or open in a new tab.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                        <a
                          href={fileUrl}
                          download={fileName}
                          className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download & View Presentation</span>
                        </a>
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Open File</span>
                        </a>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="max-w-md w-full bg-white rounded-3xl border border-[#E8DFD1] p-8 text-center space-y-4 shadow-md">
                    <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700 mx-auto">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-black text-stone-900">{fileName}</h4>
                      <p className="text-xs text-stone-500 font-medium">{ext.toUpperCase()} File</p>
                    </div>
                    <p className="text-xs text-stone-600 bg-stone-50 p-3.5 rounded-xl border border-stone-200 leading-relaxed">
                      This file format cannot be rendered inline in the browser. You can download it directly to view on your device.
                    </p>
                    <a
                      href={fileUrl}
                      download={fileName}
                      className="inline-flex px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs items-center gap-1.5 transition-all mx-auto"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download File</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══════════ LEADER DELETE CONFIRMATION MODAL ══════════ */}
      {deleteConfirmModal && (() => {
        const sub = deleteConfirmModal.submission;
        const hasPreviousVersions = sub.versions && sub.versions.length > 0;
        const targetVersion = deleteConfirmModal.versionNumber;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-md bg-white rounded-3xl border-2 border-rose-200 shadow-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-stone-900">Delete Submission</h3>
                    <p className="text-[11px] text-stone-500 font-medium">Deliverable: {sub.title || sub.file_name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => !isDeleting && setDeleteConfirmModal(null)}
                  disabled={isDeleting}
                  className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-stone-600 leading-relaxed">
                {hasPreviousVersions ? (
                  <p>
                    Are you sure you want to delete <strong className="text-stone-900">Version {targetVersion}</strong>?
                    The deliverable will be rolled back to{' '}
                    <strong className="text-stone-900">Version {targetVersion - 1}</strong> and its previous file will be
                    restored.
                  </p>
                ) : (
                  <p>
                    Are you sure you want to delete this submission? All uploaded files and submission records for this deliverable channel will be completely removed.
                  </p>
                )}

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1">
                  <div className="font-black flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                    <span>Submission Deletion Policy</span>
                  </div>
                  <p>
                    Deliverables can only be deleted by the Team Leader prior to mentor review or official acceptance. Once mentor feedback has been recorded, deliverables are locked for evaluation.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmModal(null)}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSubmission}
                  disabled={isDeleting}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>{hasPreviousVersions ? `Delete v${targetVersion} & Rollback` : 'Confirm Delete'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default SubmissionsFeedbackTab;
