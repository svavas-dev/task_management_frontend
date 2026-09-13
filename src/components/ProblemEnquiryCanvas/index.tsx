import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Compass, Download, ShieldCheck, ArrowRight, ArrowLeft, 
  Lock, CheckCircle2, Edit3, Eye, Check
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { EventService } from '@/services/event.service';
import { exportCanvasToPDF, CanvasExportMeta } from '@/utils/canvasExportUtils';
import { subscribeRealtimeEvent, emitRealtimeEvent, connectLiveStream } from '@/utils/realtimeSync';

export interface ProblemEnquiryCanvasData {
  problemStatement: string;
  breakdown: {
    scientific: string;
    technical: string;
    functional: string;
    generic: string;
  };
  fundamentalLaws: {
    science: string;
    technology: string;
  };
  relatedFrameworks: {
    science: string;
    technology: string;
  };
  similarSolutions: string;
  keyInsights: string;
  analogies: string;
  resourcesRequirements: string;
  proposedSolution: string;
  lastUpdatedBy?: string;
  lastUpdatedAt?: string;
}

const DEFAULT_CANVAS_DATA: ProblemEnquiryCanvasData = {
  problemStatement: '',
  breakdown: {
    scientific: '',
    technical: '',
    functional: '',
    generic: '',
  },
  fundamentalLaws: {
    science: '',
    technology: '',
  },
  relatedFrameworks: {
    science: '',
    technology: '',
  },
  similarSolutions: '',
  keyInsights: '',
  analogies: '',
  resourcesRequirements: '',
  proposedSolution: '',
};

interface ProblemEnquiryCanvasProps {
  teamId: string;
  eventId?: string;
  initialData?: Partial<ProblemEnquiryCanvasData>;
  initialProblemStatement?: string;
  isReadOnly?: boolean;
  currentUserDisplayName?: string;
  exportMeta?: CanvasExportMeta;
  onSave?: (data: ProblemEnquiryCanvasData) => Promise<void> | void;
}

interface ActiveEditor {
  name: string;
  section: string;
  lastActive: number;
}

const STAGE_METADATA = [
  {
    id: 'problem_statement',
    num: 1,
    title: 'Problem Statement & Description',
    shortTitle: '1. Problem',
    color: '#F8F9FA',
    textColor: 'text-stone-900',
    borderColor: 'border-stone-800',
    subtitle: 'Define problem statement, domain context, core challenges, and primary objectives',
    placeholder: 'Articulate the empirical problem, user pain points, domain context, constraints, and target outcomes in detail...'
  },
  {
    id: 'breakdown',
    num: 2,
    title: 'Breakdown of Problem Areas',
    shortTitle: '2. Breakdown',
    color: '#A9D08E',
    textColor: 'text-stone-900',
    borderColor: 'border-stone-800',
    subtitle: 'Systematic multi-quadrant decomposition of scientific, technical, functional, and generic dimensions'
  },
  {
    id: 'fundamental_laws',
    num: 3,
    title: 'Fundamental Laws, Rules, Theory Linked',
    shortTitle: '3. Laws & Rules',
    color: '#FFE599',
    textColor: 'text-stone-900',
    borderColor: 'border-stone-800',
    subtitle: 'Scientific principles, natural phenomena, and theoretical computer science laws governing the domain'
  },
  {
    id: 'related_frameworks',
    num: 4,
    title: 'Related Frameworks / Math / Logic Models Applicable',
    shortTitle: '4. Frameworks',
    color: '#BDD7EE',
    textColor: 'text-stone-900',
    borderColor: 'border-stone-800',
    subtitle: 'Mathematical formulations, statistical abstractions, architectures, and standard protocols'
  },
  {
    id: 'similar_solutions',
    num: 5,
    title: 'Identify Similar Solutions, Comparable Products',
    shortTitle: '5. Prior Art',
    color: '#F8CBAD',
    textColor: 'text-stone-900',
    borderColor: 'border-stone-800',
    subtitle: 'Existing market products, academic literature, open-source repositories, and known patents',
    placeholder: 'Analyze prior art, existing market solutions, patents, benchmarks, strengths, limitations, and key differentiators...'
  },
  {
    id: 'resources_requirements',
    num: 6,
    title: 'Map Resources & Support Requirements',
    shortTitle: '6. Resources',
    color: '#D1D5DB',
    textColor: 'text-stone-900',
    borderColor: 'border-stone-800',
    subtitle: 'Hardware, compute infrastructure, APIs, domain datasets, testbeds, and mentor guidance',
    placeholder: 'Document hardware sensors, cloud infrastructure, compute credits, test datasets, APIs, lab access, and specialized mentorship...'
  },
  {
    id: 'proposed_solution',
    num: 7,
    title: 'Proposed Solution & Impact',
    shortTitle: '7. Solution & Impact',
    color: '#FF99CC',
    textColor: 'text-stone-900',
    borderColor: 'border-stone-800',
    subtitle: 'Core hypothesis, engineering prototype, validation milestones, and measurable real-world outcomes',
    placeholder: 'State the core hypothesis, engineering architecture, prototype specifications, validation criteria, and measurable social or technological impact...'
  }
];

export const ProblemEnquiryCanvas: React.FC<ProblemEnquiryCanvasProps> = ({
  teamId,
  eventId,
  initialData,
  initialProblemStatement = '',
  isReadOnly = false,
  currentUserDisplayName = 'Team Member',
  exportMeta,
  onSave,
}) => {
  const storageKey = `problem_enquiry_canvas_${teamId || 'default'}`;
  const broadcastChannelName = `canvas_channel_${teamId || 'default'}`;

  const [canvas, setCanvas] = useState<ProblemEnquiryCanvasData>(() => {
    try {
      const cached = localStorage.getItem(storageKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        return {
          ...DEFAULT_CANVAS_DATA,
          ...parsed,
          problemStatement: parsed.problemStatement || initialProblemStatement || '',
        };
      }
    } catch (e) {
      console.warn('Failed to load cached canvas:', e);
    }
    return {
      ...DEFAULT_CANVAS_DATA,
      ...initialData,
      problemStatement: initialData?.problemStatement || initialProblemStatement || '',
    };
  });

  const [syncStatus, setSyncStatus] = useState<'synced' | 'saving' | 'live'>('synced');
  const [collaboratorNotice, setCollaboratorNotice] = useState<string | null>(null);
  const [activeEditors, setActiveEditors] = useState<Record<string, ActiveEditor>>({});
  
  // EDIT & PREVIEW MODE:
  // Default is View Mode (isEditing: false), which displays the actual U-shape Canvas.
  // Clicking "Edit Canvas" sets isEditing: true, transforming into the Carousel.
  // While editing, "Preview Canvas" sets isPreviewing: true to peek at the live U-shape canvas.
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isPreviewing, setIsPreviewing] = useState<boolean>(false);
  const [currentStage, setCurrentStage] = useState<number>(0);

  const [isWindowBlurred, setIsWindowBlurred] = useState<boolean>(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingHeartbeatRef = useRef<number>(0);

  // ═════════════════════════════════════════════════════════════════════════
  // 1. SECURITY SUITE: ANTI-SCREENSHOT, ANTI-PRINT & WINDOW PRIVACY SHIELD
  // ═════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Intercept Ctrl+P / Cmd+P (Print)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        e.stopPropagation();
        toast.error('Printing is disabled on this canvas for intellectual property protection.', { id: 'no-print' });
        return;
      }

      // 2. Intercept Ctrl+S / Cmd+S (Browser Save Page)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // 3. Intercept PrintScreen key
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText('');
          }
        } catch {}
        toast.error('Screenshots are restricted on this canvas for intellectual property protection.', { id: 'no-ss' });
        return;
      }

      // 4. Keyboard Arrow Navigation in Carousel Edit Mode (when not focused inside a textarea/input)
      if (isEditing && !isPreviewing) {
        const activeTag = document.activeElement?.tagName?.toLowerCase();
        if (activeTag !== 'textarea' && activeTag !== 'input') {
          if (e.key === 'ArrowRight') {
            setCurrentStage((prev) => Math.min(prev + 1, 6));
          } else if (e.key === 'ArrowLeft') {
            setCurrentStage((prev) => Math.max(prev - 1, 0));
          }
        }
      }
    };

    // Window Blur / Focus Detection (Blurs canvas if Snipping Tool or external screenshot app opens)
    const handleWindowBlur = () => {
      setIsWindowBlurred(true);
    };

    const handleWindowFocus = () => {
      setIsWindowBlurred(false);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [isEditing, isPreviewing]);

  // Touch handlers for mobile swipe navigation in Carousel Edit Mode
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isEditing || isPreviewing) return;
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isEditing || isPreviewing || touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (diff > 50) {
      // Swiped Left -> Next Stage
      setCurrentStage((prev) => Math.min(prev + 1, 6));
    } else if (diff < -50) {
      // Swiped Right -> Previous Stage
      setCurrentStage((prev) => Math.max(prev - 1, 0));
    }
    setTouchStartX(null);
  };

  // ═════════════════════════════════════════════════════════════════════════
  // 2. DATA SYNCHRONIZATION & REALTIME COLLABORATION
  // ═════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!teamId) return;
    let isMounted = true;
    EventService.getTeamCanvas(teamId)
      .then((remoteData) => {
        if (isMounted && remoteData && typeof remoteData === 'object' && Object.keys(remoteData).length > 0) {
          setCanvas((prev) => ({
            ...prev,
            ...remoteData,
            problemStatement: remoteData.problemStatement || prev.problemStatement || initialProblemStatement || '',
          }));
          try {
            localStorage.setItem(storageKey, JSON.stringify(remoteData));
          } catch {}
        }
      })
      .catch((err) => console.warn('Could not load remote canvas:', err));

    return () => {
      isMounted = false;
    };
  }, [teamId, storageKey, initialProblemStatement]);

  useEffect(() => {
    if (!eventId) return;
    const unsubSSE = connectLiveStream(eventId);
    return () => {
      unsubSSE();
    };
  }, [eventId]);

  useEffect(() => {
    if (!teamId) return;

    const unsubRealtime = subscribeRealtimeEvent((event) => {
      if (event.teamId === teamId) {
        if (event.type === 'CANVAS_SYNC') {
          const incomingData = event.data;
          const editorName = event.sender || 'A teammate';
          if (incomingData && typeof incomingData === 'object' && editorName !== currentUserDisplayName) {
            setCanvas((prev) => ({
              ...prev,
              ...incomingData,
            }));
            setCollaboratorNotice(`${editorName} saved updates`);
            setSyncStatus('live');
            setTimeout(() => setCollaboratorNotice(null), 3000);
            setTimeout(() => setSyncStatus('synced'), 1200);
          }
        } else if (event.type === 'CANVAS_TYPING') {
          const editorName = event.editorName || event.sender;
          const section = event.section || 'Canvas';
          if (editorName && editorName !== currentUserDisplayName) {
            setActiveEditors((prev) => ({
              ...prev,
              [editorName]: {
                name: editorName,
                section,
                lastActive: Date.now(),
              },
            }));
          }
        }
      }
    });

    return () => {
      unsubRealtime();
    };
  }, [teamId, currentUserDisplayName]);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const channel = new BroadcastChannel(broadcastChannelName);
        channelRef.current = channel;

        channel.onmessage = (event) => {
          if (event.data?.type === 'CANVAS_SYNC') {
            const incomingData = event.data.data;
            const editorName = event.data.sender || 'A teammate';
            if (editorName !== currentUserDisplayName) {
              setCanvas((prev) => ({ ...prev, ...incomingData }));
              setCollaboratorNotice(`${editorName} saved updates`);
              setSyncStatus('live');
              setTimeout(() => setCollaboratorNotice(null), 3000);
              setTimeout(() => setSyncStatus('synced'), 1200);
            }
          } else if (event.data?.type === 'CANVAS_TYPING') {
            const editorName = event.data.editorName;
            const section = event.data.section || 'Canvas';
            if (editorName && editorName !== currentUserDisplayName) {
              setActiveEditors((prev) => ({
                ...prev,
                [editorName]: {
                  name: editorName,
                  section,
                  lastActive: Date.now(),
                },
              }));
            }
          }
        };
      }
    } catch (err) {
      console.warn('BroadcastChannel error:', err);
    }

    return () => {
      channelRef.current?.close();
    };
  }, [broadcastChannelName, currentUserDisplayName]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setActiveEditors((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const key in next) {
          if (now - next[key].lastActive > 3500) {
            delete next[key];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const notifyTyping = useCallback((sectionName: string) => {
    if (isReadOnly) return;
    const now = Date.now();
    if (now - lastTypingHeartbeatRef.current > 1200) {
      lastTypingHeartbeatRef.current = now;

      emitRealtimeEvent({
        type: 'CANVAS_TYPING',
        teamId,
        editorName: currentUserDisplayName,
        section: sectionName,
        timestamp: now,
      });

      if (teamId) {
        EventService.notifyCanvasActivity(teamId, {
          section: sectionName,
          status: 'editing',
        }).catch(() => null);
      }
    }
  }, [isReadOnly, teamId, currentUserDisplayName]);

  const triggerAutoSave = useCallback((updated: ProblemEnquiryCanvasData) => {
    setSyncStatus('saving');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
        
        channelRef.current?.postMessage({
          type: 'CANVAS_SYNC',
          data: updated,
          sender: currentUserDisplayName,
        });

        emitRealtimeEvent({
          type: 'CANVAS_SYNC',
          teamId,
          data: updated,
          sender: currentUserDisplayName,
        });

        if (teamId) {
          await EventService.updateTeamCanvas(teamId, updated).catch((e) => {
            console.warn('Canvas remote sync warning:', e);
          });
        }

        if (onSave) {
          await onSave(updated);
        }
        setSyncStatus('synced');
      } catch (err) {
        console.error('Canvas save error:', err);
        setSyncStatus('synced');
      }
    }, 600);
  }, [storageKey, currentUserDisplayName, teamId, onSave]);

  const updateField = (
    updater: (prev: ProblemEnquiryCanvasData) => ProblemEnquiryCanvasData,
    sectionName?: string
  ) => {
    if (isReadOnly) return;
    if (sectionName) {
      notifyTyping(sectionName);
    }
    setCanvas((prev) => {
      const next = updater(prev);
      const withMeta: ProblemEnquiryCanvasData = {
        ...next,
        lastUpdatedBy: currentUserDisplayName,
        lastUpdatedAt: new Date().toISOString(),
      };
      triggerAutoSave(withMeta);
      return withMeta;
    });
  };

  // Direct 7-Slide Landscape PDF Export
  const handleExportPDF = () => {
    try {
      exportCanvasToPDF(canvas, {
        teamName: exportMeta?.teamName,
        problemTitle: exportMeta?.problemTitle || canvas.problemStatement?.slice(0, 70) || initialProblemStatement,
        psId: exportMeta?.psId,
        mentorName: exportMeta?.mentorName,
        ...exportMeta,
      });
      toast.success('7-Slide Presentation PDF downloaded successfully!');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to generate PDF export');
    }
  };

  // Quick jump from U-Shape view directly into editing that section in the Carousel
  const startEditingStage = (stageIdx: number) => {
    if (isReadOnly) return;
    setCurrentStage(stageIdx);
    setIsEditing(true);
    setIsPreviewing(false);
  };

  const activeEditorsList = Object.values(activeEditors);
  const activeStageMeta = STAGE_METADATA[currentStage];

  // When isEditing is true and isPreviewing is false, we render the Carousel slider.
  // In all other cases (default view mode OR during active preview), we render the U-Shape Canvas.
  const isShowingCarousel = isEditing && !isPreviewing;

  return (
    <div 
      className="w-full space-y-4 font-sans select-none relative"
      onContextMenu={(e) => e.preventDefault()}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* PRINT PROTECTION STYLESHEET: Renders blank pages if print forced */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      <style>{`
        @media print {
          html, body, #root, * {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
          }
        }
      `}</style>

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* PRIVACY SHIELD: Active when Snipping Tool or external app blurs window */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      {isWindowBlurred && (
        <div className="fixed inset-0 z-50 bg-stone-900/90 backdrop-blur-xl flex flex-col items-center justify-center text-white p-6 text-center animate-in fade-in duration-200">
          <div className="w-16 h-16 rounded-3xl bg-white/10 border-2 border-white/20 flex items-center justify-center mb-4 text-emerald-400">
            <Lock className="w-8 h-8" />
          </div>
          <h3 className="text-lg sm:text-xl font-black tracking-wide uppercase mb-1.5">
            Sthitih Protected Workspace
          </h3>
          <p className="text-xs sm:text-sm text-stone-300 max-w-md">
            Display suspended while application is inactive. Click back into this window to resume collaboration.
          </p>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* 1. TOP HEADER & STREAMLINED EXPORT CONTROLS */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl sm:rounded-3xl border-2 border-[#D8CFBC] shadow-xs">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs shrink-0 mt-0.5 sm:mt-0">
            <Compass className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs sm:text-base font-black text-stone-900 uppercase tracking-wide">
                Problem Enquiry Canvas
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Simultaneous Workspace
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-stone-500 font-medium line-clamp-2 sm:line-clamp-none">
              Empirical Innovation Framework • <strong className="text-stone-700">© All rights reserved. Intellectual Property of Svavas. Author: Mr. Mohanakrishna Kalahasthi.</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
          {/* STREAMLINED LIVE SYNC BADGE */}
          <div className="flex items-center transition-all">
            {activeEditorsList.length > 0 ? (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-[10px] sm:text-xs font-bold text-purple-900 shadow-2xs animate-pulse">
                <span className="w-2 h-2 rounded-full bg-purple-600 animate-ping shrink-0" />
                <span className="truncate max-w-[140px] sm:max-w-[200px]">
                  {activeEditorsList[0].name} typing in {activeEditorsList[0].section}...
                </span>
              </div>
            ) : syncStatus === 'saving' ? (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-[10px] sm:text-xs font-bold text-amber-900 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                <span>Saving changes...</span>
              </div>
            ) : collaboratorNotice ? (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[10px] sm:text-xs font-bold text-emerald-900 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>{collaboratorNotice}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#D8CFBC] text-[10px] sm:text-xs font-semibold text-stone-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>Synced Live</span>
              </div>
            )}
          </div>

          {/* EDIT & PREVIEW MODE ACTION BUTTONS */}
          {!isEditing ? (
            /* DEFAULT VIEW MODE: "Edit Canvas" button activates carousel edit mode */
            !isReadOnly && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(true);
                  setIsPreviewing(false);
                }}
                className="px-3.5 sm:px-4 py-1.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                title="Edit Canvas in Carousel Mode"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Canvas</span>
              </button>
            )
          ) : (
            /* ACTIVE EDIT MODE: "Preview Canvas" peek button + "Done Editing" save & exit button */
            <div className="flex items-center gap-2">
              {!isPreviewing ? (
                <button
                  type="button"
                  onClick={() => setIsPreviewing(true)}
                  className="px-3 sm:px-3.5 py-1.5 rounded-xl border-2 border-[#D8CFBC] bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                  title="Preview how the U-Shape Canvas looks right now"
                >
                  <Eye className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>Preview Canvas</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPreviewing(false)}
                  className="px-3 sm:px-3.5 py-1.5 rounded-xl border-2 border-[#1B4332] bg-[#EAF4EE] text-[#1B4332] text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                  title="Return to Carousel Editor"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Return to Editor</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setIsPreviewing(false);
                  toast.success('Canvas edits saved!');
                }}
                className="px-3.5 sm:px-4 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                title="Exit edit mode and view completed U-Shape canvas"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Done Editing</span>
              </button>
            </div>
          )}

          {/* DEDICATED PDF EXPORT BUTTON */}
          <button
            type="button"
            onClick={handleExportPDF}
            className="px-3.5 sm:px-4 py-1.5 rounded-xl border-2 border-[#1B4332] bg-[#FAF8F5] hover:bg-white text-stone-800 text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
            title="Download 7-Slide Landscape Presentation PDF"
          >
            <Download className="w-3.5 h-3.5 text-[#1B4332]" />
            <span>Export as PDF</span>
          </button>
        </div>
      </div>

      {/* LIVE PREVIEW STATUS BANNER (When in edit mode and peeking at U-Shape preview) */}
      {isEditing && isPreviewing && (
        <div className="w-full bg-[#EAF4EE] border-2 border-[#A4C3B2] px-4 py-2 rounded-2xl flex items-center justify-between text-xs font-bold text-[#1B4332] shadow-2xs">
          <span className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#2D6A4F]" />
            <span>Live U-Shape Preview Mode — Your active changes are reflected below</span>
          </span>
          <button
            type="button"
            onClick={() => setIsPreviewing(false)}
            className="px-3 py-1 rounded-xl bg-[#1B4332] text-white text-xs font-bold hover:bg-[#2D6A4F] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Return to Carousel Editor</span>
          </button>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* 2. OPTICAL MOIRÉ CAMERA INTERFERENCE & WATERMARK CONTAINER */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-[#1E3A1E] p-1.5 sm:p-3 rounded-2xl sm:rounded-3xl shadow-2xl border-2 sm:border-4 border-[#1B4332] relative overflow-hidden">
        
        {/* Fine sub-pixel optical raster interference mesh: causes spatial aliasing on phone camera sensors */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-40 z-10"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, rgba(0, 0, 0, 0.018) 0px, rgba(0, 0, 0, 0.018) 1px, transparent 1px, transparent 2px)`
          }}
        />

        {/* Diagonal repetitive watermark pattern */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.035] flex flex-wrap items-center justify-around gap-12 select-none overflow-hidden z-0"
          style={{ transform: 'rotate(-18deg) scale(1.15)' }}
        >
          {Array.from({ length: 40 }).map((_, i) => (
            <span key={i} className="text-xs font-black uppercase tracking-widest text-stone-900 whitespace-nowrap">
              Sthitih Empirical Innovation Canvas™ • Svavas • Mr. Mohanakrishna Kalahasthi
            </span>
          ))}
        </div>

        <div className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-5 relative z-20 space-y-4">

          {/* ══════════════════════════════════════════════════════════════ */}
          {/* VIEW A: HORIZONTAL CAROUSEL SWIPE FLOW (ACTIVE EDIT MODE)      */}
          {/* ══════════════════════════════════════════════════════════════ */}
          {isShowingCarousel ? (
            <div className="space-y-3.5 animate-in fade-in zoom-in-95 duration-150">
              {/* TOP STEPPER BREADCRUMBS */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none border-b border-stone-100">
                {STAGE_METADATA.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setCurrentStage(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      currentStage === idx
                        ? 'bg-[#1B4332] text-white shadow-xs'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    <span 
                      className="w-2 h-2 rounded-full border border-black/20 shrink-0" 
                      style={{ backgroundColor: st.color }}
                    />
                    <span>{st.shortTitle}</span>
                  </button>
                ))}
              </div>

              {/* STANDARDIZED STAGE HEADER (OUTSIDE THE BOX) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#1B4332] text-white shrink-0">
                    Stage {activeStageMeta.num} of 7
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-stone-900 uppercase tracking-wide">
                    {activeStageMeta.title}
                  </h3>
                </div>
                <span className="text-[11px] text-stone-500 font-medium">
                  {activeStageMeta.subtitle}
                </span>
              </div>

              {/* ACTIVE STAGE CAROUSEL CARD */}
              <div 
                className="border-2 border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 transition-all duration-200"
                style={{ backgroundColor: activeStageMeta.color }}
              >
                {/* STAGE 1: PROBLEM STATEMENT */}
                {currentStage === 0 && (
                  <div className="flex flex-col min-h-[280px] sm:min-h-[340px]">
                    <textarea
                      value={canvas.problemStatement}
                      disabled={isReadOnly}
                      onFocus={() => notifyTyping('Problem Statement & Description')}
                      onChange={(e) => updateField((prev) => ({ ...prev, problemStatement: e.target.value }), 'Problem Statement & Description')}
                      placeholder={activeStageMeta.placeholder}
                      className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none leading-relaxed placeholder:text-stone-600 min-h-[260px] sm:min-h-[320px]"
                    />
                  </div>
                )}

                {/* STAGE 2: BREAKDOWN OF PROBLEM AREAS (4 QUADRANTS) */}
                {currentStage === 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[140px] sm:min-h-[160px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Scientific
                      </span>
                      <textarea
                        value={canvas.breakdown.scientific}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Scientific')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, scientific: e.target.value } }), 'Breakdown - Scientific')}
                        placeholder="Scientific inquiry, core hypotheses, natural phenomena, and empirical questions..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[140px] sm:min-h-[160px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Technical
                      </span>
                      <textarea
                        value={canvas.breakdown.technical}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Technical')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, technical: e.target.value } }), 'Breakdown - Technical')}
                        placeholder="Technical barriers, architectural complexity, tech stack constraints, and scaling hurdles..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[140px] sm:min-h-[160px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Functional
                      </span>
                      <textarea
                        value={canvas.breakdown.functional}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Functional')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, functional: e.target.value } }), 'Breakdown - Functional')}
                        placeholder="Functional user requirements, operational workflows, ergonomics, and accessibility..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[140px] sm:min-h-[160px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Generic
                      </span>
                      <textarea
                        value={canvas.breakdown.generic}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Generic')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, generic: e.target.value } }), 'Breakdown - Generic')}
                        placeholder="Broader economic context, policy constraints, sustainability, ethical impact..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                  </div>
                )}

                {/* STAGE 3: FUNDAMENTAL LAWS, RULES, THEORY (2 COLUMNS) */}
                {currentStage === 2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[240px] sm:min-h-[280px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Science
                      </span>
                      <textarea
                        value={canvas.fundamentalLaws.science}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Fundamental Laws - Science')}
                        onChange={(e) => updateField((prev) => ({ ...prev, fundamentalLaws: { ...prev.fundamentalLaws, science: e.target.value } }), 'Fundamental Laws - Science')}
                        placeholder="Physical, chemical, biological, and mathematical governing laws..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[240px] sm:min-h-[280px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Technology
                      </span>
                      <textarea
                        value={canvas.fundamentalLaws.technology}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Fundamental Laws - Technology')}
                        onChange={(e) => updateField((prev) => ({ ...prev, fundamentalLaws: { ...prev.fundamentalLaws, technology: e.target.value } }), 'Fundamental Laws - Technology')}
                        placeholder="Computer science paradigms, CAP theorem, algorithmic complexity, information theory..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                  </div>
                )}

                {/* STAGE 4: RELATED FRAMEWORKS / MATH / LOGIC MODELS (2 COLUMNS) */}
                {currentStage === 3 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[240px] sm:min-h-[280px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Science
                      </span>
                      <textarea
                        value={canvas.relatedFrameworks.science}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Related Frameworks - Science')}
                        onChange={(e) => updateField((prev) => ({ ...prev, relatedFrameworks: { ...prev.relatedFrameworks, science: e.target.value } }), 'Related Frameworks - Science')}
                        placeholder="Mathematical formulas, statistical distributions, numerical approximations, physics engines..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                    <div className="bg-white/40 p-3 sm:p-4 rounded-xl border border-stone-800 flex flex-col min-h-[240px] sm:min-h-[280px]">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-800/40 pb-1 mb-2">
                        Technology
                      </span>
                      <textarea
                        value={canvas.relatedFrameworks.technology}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Related Frameworks - Technology')}
                        onChange={(e) => updateField((prev) => ({ ...prev, relatedFrameworks: { ...prev.relatedFrameworks, technology: e.target.value } }), 'Related Frameworks - Technology')}
                        placeholder="System frameworks, architectures, network protocols, state machines, design patterns..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-relaxed"
                      />
                    </div>
                  </div>
                )}

                {/* STAGE 5: SIMILAR SOLUTIONS, COMPARABLE PRODUCTS */}
                {currentStage === 4 && (
                  <div className="flex flex-col min-h-[280px] sm:min-h-[340px]">
                    <textarea
                      value={canvas.similarSolutions}
                      disabled={isReadOnly}
                      onFocus={() => notifyTyping('Identify Similar Solutions')}
                      onChange={(e) => updateField((prev) => ({ ...prev, similarSolutions: e.target.value }), 'Identify Similar Solutions')}
                      placeholder={activeStageMeta.placeholder}
                      className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none leading-relaxed placeholder:text-stone-600 min-h-[260px] sm:min-h-[320px]"
                    />
                  </div>
                )}

                {/* STAGE 6: MAP RESOURCES & SUPPORT REQUIREMENTS */}
                {currentStage === 5 && (
                  <div className="flex flex-col min-h-[280px] sm:min-h-[340px]">
                    <textarea
                      value={canvas.resourcesRequirements}
                      disabled={isReadOnly}
                      onFocus={() => notifyTyping('Resources & Requirements')}
                      onChange={(e) => updateField((prev) => ({ ...prev, resourcesRequirements: e.target.value }), 'Resources & Requirements')}
                      placeholder={activeStageMeta.placeholder}
                      className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none leading-relaxed placeholder:text-stone-600 min-h-[260px] sm:min-h-[320px]"
                    />
                  </div>
                )}

                {/* STAGE 7: PROPOSED SOLUTION & IMPACT */}
                {currentStage === 6 && (
                  <div className="flex flex-col min-h-[280px] sm:min-h-[340px]">
                    <textarea
                      value={canvas.proposedSolution}
                      disabled={isReadOnly}
                      onFocus={() => notifyTyping('Proposed Solution & Impact')}
                      onChange={(e) => updateField((prev) => ({ ...prev, proposedSolution: e.target.value }), 'Proposed Solution & Impact')}
                      placeholder={activeStageMeta.placeholder}
                      className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-semibold text-stone-900 resize-none leading-relaxed placeholder:text-stone-700 min-h-[260px] sm:min-h-[320px]"
                    />
                  </div>
                )}
              </div>

              {/* CAROUSEL FLOW CONTROLS (NEXT / PREVIOUS ARROWS WITH FORWARD STAGE INDICATION) */}
              <div className="flex items-center justify-between pt-1">
                {currentStage > 0 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStage((prev) => Math.max(prev - 1, 0))}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border-2 border-stone-300 text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous: {STAGE_METADATA[currentStage - 1].shortTitle}</span>
                  </button>
                ) : <div />}

                {currentStage < 6 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStage((prev) => Math.min(prev + 1, 6))}
                    className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-xs ml-auto"
                  >
                    <span>Next: {STAGE_METADATA[currentStage + 1].shortTitle}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="px-4 py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-1.5 ml-auto">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>All 7 Stages Complete</span>
                  </div>
                )}
              </div>
            </div>
          ) : (

            /* ══════════════════════════════════════════════════════════════ */
            /* VIEW B: FULL U-SHAPE CANVAS (ACTUAL DEFAULT VIEW & PREVIEW)   */
            /* ══════════════════════════════════════════════════════════════ */
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-start">
                
                {/* ══════════════ LEFT COLUMN (FLOWS DOWNWARD: 1 -> 2 -> 3) ══════════════ */}
                <div className="flex flex-col space-y-2">

                  {/* STAGE 1: PROBLEM STATEMENT & DESCRIPTION (WHITE) */}
                  <div>
                    <div className="flex items-center justify-between mb-1 px-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#1B4332] text-white">
                          Stage 1
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-stone-900 uppercase tracking-wide">
                          Problem Statement & Description
                        </h4>
                      </div>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => startEditingStage(0)}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Stage 1 in Carousel"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                    <div 
                      onClick={() => !isReadOnly && startEditingStage(0)}
                      className={`border-2 border-stone-800 bg-[#F8F9FA] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[140px] flex flex-col ${!isReadOnly ? 'cursor-pointer hover:border-emerald-700 transition-colors' : ''}`}
                    >
                      <textarea
                        value={canvas.problemStatement}
                        readOnly={!isShowingCarousel}
                        disabled={isReadOnly}
                        onClick={(e) => {
                          if (!isShowingCarousel && !isReadOnly) {
                            e.stopPropagation();
                            startEditingStage(0);
                          }
                        }}
                        onFocus={() => !isShowingCarousel && startEditingStage(0)}
                        onChange={(e) => updateField((prev) => ({ ...prev, problemStatement: e.target.value }), 'Problem Statement & Description')}
                        placeholder="Define problem statement, domain context, core challenges, and primary objectives..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-800 resize-none leading-relaxed placeholder:text-stone-400 min-h-[90px] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* DOWN ARROW 1 */}
                  <div className="flex justify-center sm:justify-end sm:pr-8 py-0.5">
                    <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                      &#x2193;
                    </span>
                  </div>

                  {/* STAGE 2: BREAKDOWN OF PROBLEM AREAS (GREEN 4 QUADRANTS) */}
                  <div>
                    <div className="flex items-center justify-between mb-1 px-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#1B4332] text-white">
                          Stage 2
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-stone-900 uppercase tracking-wide">
                          Breakdown of Problem Areas
                        </h4>
                      </div>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => startEditingStage(1)}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Stage 2 in Carousel"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                    <div 
                      onClick={() => !isReadOnly && startEditingStage(1)}
                      className={`border-2 border-stone-800 bg-[#A9D08E] rounded-xl shadow-2xs overflow-hidden ${!isReadOnly ? 'cursor-pointer hover:border-emerald-800 transition-colors' : ''}`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y-2 sm:divide-y-0 divide-stone-800">
                        <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col sm:border-r-2 sm:border-b-2 sm:border-stone-800">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Scientific
                          </span>
                          <textarea
                            value={canvas.breakdown.scientific}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(1);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(1)}
                            onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, scientific: e.target.value } }), 'Breakdown - Scientific')}
                            placeholder="Scientific inquiry & hypothesis..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                        <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col sm:border-b-2 sm:border-stone-800">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Technical
                          </span>
                          <textarea
                            value={canvas.breakdown.technical}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(1);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(1)}
                            onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, technical: e.target.value } }), 'Breakdown - Technical')}
                            placeholder="Technical barriers & tech stack challenges..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                        <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col sm:border-r-2 sm:border-stone-800">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Functional
                          </span>
                          <textarea
                            value={canvas.breakdown.functional}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(1);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(1)}
                            onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, functional: e.target.value } }), 'Breakdown - Functional')}
                            placeholder="Functional user requirements & workflows..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                        <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Generic
                          </span>
                          <textarea
                            value={canvas.breakdown.generic}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(1);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(1)}
                            onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, generic: e.target.value } }), 'Breakdown - Generic')}
                            placeholder="Broader context, policy, environmental impact..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DOWN ARROW 2 */}
                  <div className="flex justify-center sm:justify-end sm:pr-8 py-0.5">
                    <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                      &#x2193;
                    </span>
                  </div>

                  {/* STAGE 3: FUNDAMENTAL LAWS, RULES, THEORY (YELLOW 2 COLS) */}
                  <div>
                    <div className="flex items-center justify-between mb-1 px-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#1B4332] text-white">
                          Stage 3
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-stone-900 uppercase tracking-wide">
                          Fundamental Laws, Rules, Theory Linked
                        </h4>
                      </div>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => startEditingStage(2)}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Stage 3 in Carousel"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                    <div 
                      onClick={() => !isReadOnly && startEditingStage(2)}
                      className={`border-2 border-stone-800 bg-[#FFE599] rounded-xl shadow-2xs overflow-hidden ${!isReadOnly ? 'cursor-pointer hover:border-amber-700 transition-colors' : ''}`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y-2 sm:divide-y-0 divide-stone-800 min-h-[130px]">
                        <div className="p-2.5 sm:p-3 flex flex-col sm:border-r-2 sm:border-stone-800">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Science
                          </span>
                          <textarea
                            value={canvas.fundamentalLaws.science}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(2);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(2)}
                            onChange={(e) => updateField((prev) => ({ ...prev, fundamentalLaws: { ...prev.fundamentalLaws, science: e.target.value } }), 'Fundamental Laws - Science')}
                            placeholder="Physical, chemical, mathematical laws..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                        <div className="p-2.5 sm:p-3 flex flex-col">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Technology
                          </span>
                          <textarea
                            value={canvas.fundamentalLaws.technology}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(2);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(2)}
                            onChange={(e) => updateField((prev) => ({ ...prev, fundamentalLaws: { ...prev.fundamentalLaws, technology: e.target.value } }), 'Fundamental Laws - Technology')}
                            placeholder="Computer science paradigms, algorithmic complexity..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ══════════════ RIGHT COLUMN (FLOWS UPWARD IN U-SHAPE: 4 -> 5 -> 6 -> 7) ══════════════ */}
                <div className="flex flex-col space-y-2">

                  {/* STAGE 7: PROPOSED SOLUTION & IMPACT (VIBRANT PINK - AT TOP RIGHT!) */}
                  <div>
                    <div className="flex items-center justify-between mb-1 px-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#1B4332] text-white">
                          Stage 7
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-stone-900 uppercase tracking-wide">
                          Proposed Solution & Impact
                        </h4>
                      </div>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => startEditingStage(6)}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Stage 7 in Carousel"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                    <div 
                      onClick={() => !isReadOnly && startEditingStage(6)}
                      className={`border-2 border-stone-800 bg-[#FF99CC] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[140px] flex flex-col ${!isReadOnly ? 'cursor-pointer hover:border-pink-800 transition-colors' : ''}`}
                    >
                      <textarea
                        value={canvas.proposedSolution}
                        readOnly={!isShowingCarousel}
                        disabled={isReadOnly}
                        onClick={(e) => {
                          if (!isShowingCarousel && !isReadOnly) {
                            e.stopPropagation();
                            startEditingStage(6);
                          }
                        }}
                        onFocus={() => !isShowingCarousel && startEditingStage(6)}
                        onChange={(e) => updateField((prev) => ({ ...prev, proposedSolution: e.target.value }), 'Proposed Solution & Impact')}
                        placeholder="State the core hypothesis, engineering architecture, prototype outcomes, and measurable impact..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-semibold text-stone-900 resize-none placeholder:text-stone-700 leading-relaxed cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* UP ARROW 3 (FLOWS UP TOWARDS PROPOSED SOLUTION) */}
                  <div className="flex justify-center sm:justify-start sm:pl-8 py-0.5">
                    <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                      &#x2191;
                    </span>
                  </div>

                  {/* STAGE 6: MAP RESOURCES & SUPPORT REQUIREMENTS (GREY) */}
                  <div>
                    <div className="flex items-center justify-between mb-1 px-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#1B4332] text-white">
                          Stage 6
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-stone-900 uppercase tracking-wide">
                          Map Resources & Support Requirements
                        </h4>
                      </div>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => startEditingStage(5)}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Stage 6 in Carousel"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                    <div 
                      onClick={() => !isReadOnly && startEditingStage(5)}
                      className={`border-2 border-stone-800 bg-[#D1D5DB] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[120px] flex flex-col ${!isReadOnly ? 'cursor-pointer hover:border-slate-800 transition-colors' : ''}`}
                    >
                      <textarea
                        value={canvas.resourcesRequirements}
                        readOnly={!isShowingCarousel}
                        disabled={isReadOnly}
                        onClick={(e) => {
                          if (!isShowingCarousel && !isReadOnly) {
                            e.stopPropagation();
                            startEditingStage(5);
                          }
                        }}
                        onFocus={() => !isShowingCarousel && startEditingStage(5)}
                        onChange={(e) => updateField((prev) => ({ ...prev, resourcesRequirements: e.target.value }), 'Resources & Requirements')}
                        placeholder="Hardware sensors, compute credits, test datasets, APIs, faculty mentorship..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* UP ARROW 2 */}
                  <div className="flex justify-center sm:justify-start sm:pl-8 py-0.5">
                    <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                      &#x2191;
                    </span>
                  </div>

                  {/* STAGE 5: IDENTIFY SIMILAR SOLUTIONS, COMPARABLE PRODUCTS (PEACH/BEIGE) */}
                  <div>
                    <div className="flex items-center justify-between mb-1 px-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#1B4332] text-white">
                          Stage 5
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-stone-900 uppercase tracking-wide">
                          Identify Similar Solutions, Comparable Products
                        </h4>
                      </div>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => startEditingStage(4)}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Stage 5 in Carousel"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                    <div 
                      onClick={() => !isReadOnly && startEditingStage(4)}
                      className={`border-2 border-stone-800 bg-[#F8CBAD] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[120px] flex flex-col ${!isReadOnly ? 'cursor-pointer hover:border-orange-800 transition-colors' : ''}`}
                    >
                      <textarea
                        value={canvas.similarSolutions}
                        readOnly={!isShowingCarousel}
                        disabled={isReadOnly}
                        onClick={(e) => {
                          if (!isShowingCarousel && !isReadOnly) {
                            e.stopPropagation();
                            startEditingStage(4);
                          }
                        }}
                        onFocus={() => !isShowingCarousel && startEditingStage(4)}
                        onChange={(e) => updateField((prev) => ({ ...prev, similarSolutions: e.target.value }), 'Identify Similar Solutions')}
                        placeholder="Analyze prior art, competitor solutions, existing open-source repos, patents..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* UP ARROW 1 */}
                  <div className="flex justify-center sm:justify-start sm:pl-8 py-0.5">
                    <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                      &#x2191;
                    </span>
                  </div>

                  {/* STAGE 4: RELATED FRAMEWORKS / MATH / LOGIC MODELS (BLUE 2 COLS - AT BOTTOM RIGHT) */}
                  <div>
                    <div className="flex items-center justify-between mb-1 px-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#1B4332] text-white">
                          Stage 4
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-stone-900 uppercase tracking-wide">
                          Related Frameworks / Math / Logic Models Applicable
                        </h4>
                      </div>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => startEditingStage(3)}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Stage 4 in Carousel"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                    <div 
                      onClick={() => !isReadOnly && startEditingStage(3)}
                      className={`border-2 border-stone-800 bg-[#BDD7EE] rounded-xl shadow-2xs overflow-hidden ${!isReadOnly ? 'cursor-pointer hover:border-blue-800 transition-colors' : ''}`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y-2 sm:divide-y-0 divide-stone-800 min-h-[130px]">
                        <div className="p-2.5 sm:p-3 flex flex-col sm:border-r-2 sm:border-stone-800">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Science
                          </span>
                          <textarea
                            value={canvas.relatedFrameworks.science}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(3);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(3)}
                            onChange={(e) => updateField((prev) => ({ ...prev, relatedFrameworks: { ...prev.relatedFrameworks, science: e.target.value } }), 'Related Frameworks - Science')}
                            placeholder="Mathematical formulas, statistical models, physics engines..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                        <div className="p-2.5 sm:p-3 flex flex-col">
                          <span className="text-[11px] font-black text-stone-900 uppercase tracking-wide mb-1 block">
                            Technology
                          </span>
                          <textarea
                            value={canvas.relatedFrameworks.technology}
                            readOnly={!isShowingCarousel}
                            disabled={isReadOnly}
                            onClick={(e) => {
                              if (!isShowingCarousel && !isReadOnly) {
                                e.stopPropagation();
                                startEditingStage(3);
                              }
                            }}
                            onFocus={() => !isShowingCarousel && startEditingStage(3)}
                            onChange={(e) => updateField((prev) => ({ ...prev, relatedFrameworks: { ...prev.relatedFrameworks, technology: e.target.value } }), 'Related Frameworks - Technology')}
                            placeholder="System frameworks, architectures, protocols, state machines..."
                            className="w-full flex-1 bg-transparent border-0 outline-none text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* U-SHAPE BOTTOM CONNECTOR (CURVES FROM YELLOW STAGE 3 TO BLUE STAGE 4) */}
              <div className="hidden lg:flex items-center justify-between px-16 py-2 border-t-2 border-dashed border-stone-300 text-[#783F04] font-black text-xs">
                <span>Stage 3 (Fundamental Laws)</span>
                <span className="flex items-center gap-2 text-sm">
                  <span>Continuous Inquiry Flow Across Frameworks</span>
                  <span>&#x27F6;</span>
                </span>
                <span>Stage 4 (Related Frameworks)</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* 3. COPYRIGHT PROTECTION & AUTHOR CREDITS (SVAVAS & AUTHOR)       */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-[#FAF6F0] border-2 border-[#D8CFBC] rounded-2xl p-4 text-center space-y-1.5 shadow-2xs">
        <div className="flex items-center justify-center gap-2 text-xs font-black text-stone-900">
          <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
          <span>© Intellectual Property & Copyright Notice</span>
          <span className="text-stone-300">•</span>
          <span className="text-[#1B4332]">Sthitih Empirical Innovation Canvas™</span>
        </div>
        <p className="text-xs font-black text-stone-800">
          All rights reserved. Intellectual Property of Svavas. Author: Mr. Mohanakrishna Kalahasthi.
        </p>
        <p className="text-[10px] text-stone-500 font-medium max-w-2xl mx-auto">
          The Problem Enquiry Canvas architecture, multi-quadrant analytical methodology, theoretical synthesis, and pedagogical framework are proprietary intellectual property. Unauthorized reproduction, institutional derivation, or commercial redistribution without prior written consent is strictly prohibited.
        </p>
      </div>
    </div>
  );
};

export default ProblemEnquiryCanvas;
