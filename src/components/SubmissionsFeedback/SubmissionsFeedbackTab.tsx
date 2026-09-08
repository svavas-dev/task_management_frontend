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
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Presentation,
  BookOpen,
  Lock,
  RefreshCw,
  Award,
  X,
  Loader2,
  FileCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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

  // Version History Toggle State
  const [openHistoryMap, setOpenHistoryMap] = useState<Record<string, boolean>>({});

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
          event.type === 'TEAM_FEEDBACK_COMMENT') &&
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
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-stone-100 text-stone-600 border border-stone-200">
          Not Submitted
        </span>
      );
    }
    if (sub.status === 'accepted') {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
          <span>Accepted by Mentor</span>
        </span>
      );
    }
    if (sub.status === 'revision_requested') {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 animate-pulse">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
          <span>Revision Requested</span>
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-900 border border-blue-300 flex items-center gap-1">
        <Clock className="w-3.5 h-3.5 text-blue-700" />
        <span>Under Review</span>
      </span>
    );
  };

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
                  Mentor: Review & Evaluation Gateway
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
              Project Deliverables, Version Control & Mentor Review
            </h2>
            <p className="text-xs text-stone-600 font-medium max-w-3xl mt-1 leading-relaxed">
              Upload your hackathon deliverables across the 3 mandatory channels. Faculty & Industry Mentors review
              submissions, provide targeted feedback, or recommend revisions. Only mentor-accepted presentation decks are
              forwarded to the official judging evaluators.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchSubmissions();
            }}
            className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] text-stone-700 hover:bg-stone-100 transition-all shrink-0 cursor-pointer self-start sm:self-center"
            title="Refresh submissions"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* GUIDELINE SPECIFICATIONS BAR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
              1. Idea Presentation PPT
            </span>
            <p className="text-[11px] text-stone-600 font-medium">
              Formats: <strong>.ppt, .pptx, .pdf, .doc, .docx</strong> (Max <strong>5MB</strong>). Moves to Evaluators upon acceptance.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-800 block">
              2. Research Notes
            </span>
            <p className="text-[11px] text-stone-600 font-medium">
              Formats: <strong>.doc, .docx, .pdf</strong> (Max <strong>5MB</strong>). Architecture briefs & benchmarks.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block">
              3. PoC / Prototype Image
            </span>
            <p className="text-[11px] text-stone-600 font-medium">
              Formats: <strong>.jpg, .jpeg, .png</strong> (Max <strong>500KB</strong>). Hardware/schematic/UI screenshot.
            </p>
          </div>
        </div>
      </div>

      {/* ══════════ 3 SUBMISSION CARDS ══════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {(['idea_ppt', 'research_notes', 'poc_image'] as const).map((catKey) => {
          const config = CATEGORY_CONFIG[catKey];
          const sub = submissions[catKey];
          const Icon = config.icon;
          const isAccepted = sub?.status === 'accepted';
          const isRevisionRequested = sub?.status === 'revision_requested';
          const feedbacks = sub?.TeamSubmissionFeedbacks || [];

          return (
            <div
              key={catKey}
              className="bg-white border-2 border-[#E8DFD1] rounded-3xl shadow-sm p-5 sm:p-6 flex flex-col justify-between space-y-5 transition-all hover:shadow-md"
            >
              {/* TOP CARD HEADER */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] flex items-center justify-center text-[#1B4332] shrink-0 shadow-2xs">
                      <Icon className="w-6 h-6 text-[#1B4332]" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-stone-900 leading-snug">{config.title}</h3>
                      <span className="text-[10px] text-stone-500 font-semibold block">
                        Limit: {config.maxSizeLabel} • {config.allowedExts.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-stone-600 font-medium leading-relaxed">{config.description}</p>

                {/* CURRENT STATUS & VERSION PILL */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 flex-wrap">
                  <div className="flex items-center gap-2">
                    {getStatusBadge(sub)}
                    {sub && (
                      <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-black bg-stone-900 text-white shadow-2xs">
                        v{sub.current_version}
                      </span>
                    )}
                  </div>

                  {sub && config.isEvaluatedPpt && sub.is_moved_to_evaluation && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-300 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                      <Award className="w-3 h-3 text-purple-700" />
                      <span>In Evaluator Queue</span>
                    </span>
                  )}
                </div>

                {/* FILE DETAILS (IF SUBMITTED) */}
                {sub ? (
                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 truncate">
                        <FileCheck className="w-4 h-4 text-[#1B4332] shrink-0" />
                        <span className="text-xs font-bold text-stone-900 truncate" title={sub.file_name}>
                          {sub.file_name}
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-500 font-mono font-bold shrink-0">
                        {(sub.file_size / 1024).toFixed(0)} KB
                      </span>
                    </div>

                    {sub.description && (
                      <p className="text-[11px] text-stone-600 italic bg-white/70 p-2 rounded-xl border border-stone-200 line-clamp-2">
                        "{sub.description}"
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <a
                        href={sub.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#1B4332] font-black hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download File (v{sub.current_version})</span>
                      </a>
                      <span className="text-[10px] text-stone-400 font-medium">
                        {new Date(sub.updated_at || sub.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D8CFBC] text-center text-xs text-stone-400 italic">
                    No deliverable uploaded yet for this channel.
                  </div>
                )}
              </div>

              {/* CARD ACTIONS & FOOTER */}
              <div className="space-y-3 pt-3 border-t border-stone-100">
                {/* 1. TEAM LEADER UPLOAD / REVISE BUTTON */}
                {isLeader && (
                  <div>
                    {!sub ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveUploadCategory(catKey);
                          setUploadTitle(config.title);
                          setSelectedFile(null);
                          setFileError(null);
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Deliverable</span>
                      </button>
                    ) : (
                      <div className="space-y-2">
                        {isAccepted ? (
                          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span>Accepted by Mentor. Version Locked.</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveUploadCategory(catKey);
                              setUploadTitle(sub.title || config.title);
                              setSelectedFile(null);
                              setFileError(null);
                              setRevisionNotes('');
                            }}
                            className={`w-full py-2.5 rounded-xl text-xs font-black shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              isRevisionRequested
                                ? 'bg-amber-600 hover:bg-amber-700 text-white animate-bounce'
                                : 'bg-stone-900 hover:bg-stone-800 text-white'
                            }`}
                          >
                            <Upload className="w-4 h-4" />
                            <span>{isRevisionRequested ? 'Upload Requested Revision (v' + (sub.current_version + 1) + ')' : 'Upload New Version (v' + (sub.current_version + 1) + ')'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. TEAM MEMBER READ ONLY BADGE */}
                {!isLeader && !isMentor && (
                  <div className="p-2.5 rounded-xl bg-stone-100 border border-stone-200 text-center text-xs font-bold text-stone-600 flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-stone-500" />
                    <span>Uploads reserved for Team Leader. Q&A Active below.</span>
                  </div>
                )}

                {/* 3. MENTOR EVALUATION & REVIEW CONTROLS */}
                {isMentor && sub && !isAccepted && (
                  <div className="space-y-2 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900 block text-center">
                      Mentor Evaluation Action (v{sub.current_version})
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMentorReviewModal({ submission: sub, action: 'recommend_revision' });
                          setMentorFeedbackText('');
                        }}
                        className="py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black transition-all shadow-2xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Recommend Revision</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMentorReviewModal({ submission: sub, action: 'accept' });
                          setMentorFeedbackText('Submission accepted as valid deliverable.');
                        }}
                        className="py-2 px-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-[11px] font-black transition-all shadow-2xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Accept Deliverable</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 4. VERSION HISTORY ACCORDION */}
                {sub && Array.isArray(sub.versions) && sub.versions.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenHistoryMap((prev) => ({ ...prev, [catKey]: !prev[catKey] }))
                      }
                      className="w-full py-1.5 px-3 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 border border-stone-200 text-stone-700 text-[11px] font-bold flex items-center justify-between transition-all cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5 text-stone-500" />
                        <span>Version History ({sub.versions.length} previous)</span>
                      </span>
                      {openHistoryMap[catKey] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <AnimatePresence>
                      {openHistoryMap[catKey] && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-1.5 mt-2 pt-2 border-t border-stone-100 text-[10px]"
                        >
                          {sub.versions.map((ver) => (
                            <div
                              key={ver.version}
                              className="p-2 rounded-xl bg-[#FAF8F5] border border-stone-200 flex items-center justify-between gap-2"
                            >
                              <div>
                                <span className="font-mono font-black text-stone-800 mr-1.5">v{ver.version}</span>
                                <span className="text-stone-600 truncate max-w-[140px] inline-block align-bottom font-medium">
                                  {ver.file_name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-stone-400 font-medium">
                                  {new Date(ver.submitted_at).toLocaleDateString()}
                                </span>
                                <a
                                  href={ver.file_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#1B4332] font-black hover:underline"
                                >
                                  View
                                </a>
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* 5. MENTOR FEEDBACK & Q&A THREAD SECTION */}
                {feedbacks.length > 0 && (
                  <div className="pt-2 border-t border-stone-100 space-y-3">
                    <h4 className="text-xs font-black text-stone-900 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#1B4332]" />
                      <span>Mentor Feedback & Discussion Threads</span>
                    </h4>

                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {feedbacks.map((fb) => (
                        <div
                          key={fb.id}
                          className={`p-3 rounded-2xl border text-xs space-y-2 ${
                            fb.action === 'accept'
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : fb.action === 'recommend_revision'
                              ? 'bg-amber-50/70 border-amber-200'
                              : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-stone-900">{fb.mentor_name}</span>
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-white border border-stone-200 text-stone-700">
                                {fb.mentor_type === 'industry_mentor' ? 'Industry Mentor' : 'Faculty Mentor'}
                              </span>
                            </div>
                            <span className="font-mono text-[9px] font-bold text-stone-500">v{fb.version}</span>
                          </div>

                          <p className="text-stone-800 font-medium leading-relaxed bg-white/80 p-2.5 rounded-xl border border-stone-200/60">
                            "{fb.feedback_text}"
                          </p>

                          {/* NESTED Q&A THREAD */}
                          <div className="space-y-2 pt-1">
                            <span className="text-[9px] font-black uppercase tracking-wider text-stone-500 block">
                              Q&A Thread ({Array.isArray(fb.qna_thread) ? fb.qna_thread.length : 0} replies)
                            </span>

                            {Array.isArray(fb.qna_thread) && fb.qna_thread.length > 0 && (
                              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                                {fb.qna_thread.map((comment) => (
                                  <div
                                    key={comment.id}
                                    className="p-2 rounded-xl bg-white border border-stone-200 text-[11px] space-y-0.5"
                                  >
                                    <div className="flex justify-between items-center text-[9px] text-stone-500">
                                      <span className="font-bold text-stone-800">
                                        {comment.sender_name} ({comment.sender_role})
                                      </span>
                                      <span>{new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p className="text-stone-700 font-medium">{comment.message}</p>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* REPLY INPUT (MEMBERS, LEADERS & MENTORS CAN PARTAKE) */}
                            <div className="flex items-center gap-1.5 pt-1">
                              <input
                                type="text"
                                value={commentInputs[fb.id] || ''}
                                onChange={(e) =>
                                  setCommentInputs((prev) => ({ ...prev, [fb.id]: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && sub?.id) {
                                    handleSendComment(sub.id, fb.id);
                                  }
                                }}
                                placeholder="Ask mentor a question..."
                                className="flex-1 px-3 py-1.5 rounded-xl border border-stone-200 bg-white text-xs outline-none focus:border-[#1B4332]"
                              />
                              <button
                                type="button"
                                disabled={sendingCommentMap[fb.id] || !(commentInputs[fb.id] || '').trim() || !sub?.id}
                                onClick={() => {
                                  if (sub?.id) {
                                    handleSendComment(sub.id, fb.id);
                                  }
                                }}
                                className="p-1.5 rounded-xl bg-[#1B4332] text-white hover:bg-[#123124] transition-all disabled:opacity-50 cursor-pointer"
                                title="Send question/reply"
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
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
                    <strong>Evaluator Promotion:</strong> Accepting this Idea PPT will immediately forward it to the
                    evaluation panel for hackathon scoring.
                  </p>
                </div>
              )}

              {mentorReviewModal.action === 'recommend_revision' && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Version Control:</strong> Recommending revision will update the status to "Revision
                    Requested". When the leader re-uploads, version tracking will automatically increment to v
                    {mentorReviewModal.submission.current_version + 1}.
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
                      <span>Confirm {mentorReviewModal.action === 'accept' ? 'Acceptance' : 'Revision Request'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionsFeedbackTab;
