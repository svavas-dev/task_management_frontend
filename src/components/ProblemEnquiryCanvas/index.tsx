import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Compass, Download, 
  ShieldCheck, FileText, Presentation, ChevronDown
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { EventService } from '@/services/event.service';
import { exportCanvasToPPTX, exportCanvasToWordDoc, CanvasExportMeta } from '@/utils/canvasExportUtils';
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
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingHeartbeatRef = useRef<number>(0);

  // Close export dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch persisted canvas from backend REST API on mount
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

  // Connect to SSE Live Stream if eventId is provided (cross-device/cross-network sync)
  useEffect(() => {
    if (!eventId) return;
    const unsubSSE = connectLiveStream(eventId);
    return () => {
      unsubSSE();
    };
  }, [eventId]);

  // Subscribe to Realtime Events (BroadcastChannel + Backend SSE Stream)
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
            setCollaboratorNotice(`${editorName} saved updates to the canvas live`);
            setSyncStatus('live');
            setTimeout(() => setCollaboratorNotice(null), 4000);
            setTimeout(() => setSyncStatus('synced'), 1500);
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

  // BroadcastChannel for instant 0ms latency cross-tab editing in the same browser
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
              setCollaboratorNotice(`${editorName} updated the canvas live`);
              setSyncStatus('live');
              setTimeout(() => setCollaboratorNotice(null), 3500);
              setTimeout(() => setSyncStatus('synced'), 1500);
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

  // Clean up active editors every 1 second (fades out editors after 3.8 seconds of inactivity)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setActiveEditors((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const key in next) {
          if (now - next[key].lastActive > 3800) {
            delete next[key];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Broadcast Typing / Actively Editing Presence
  const notifyTyping = useCallback((sectionName: string) => {
    if (isReadOnly) return;
    const now = Date.now();
    if (now - lastTypingHeartbeatRef.current > 1200) {
      lastTypingHeartbeatRef.current = now;

      // 1. Broadcast locally across tabs
      emitRealtimeEvent({
        type: 'CANVAS_TYPING',
        teamId,
        editorName: currentUserDisplayName,
        section: sectionName,
        timestamp: now,
      });

      // 2. Broadcast across network via backend SSE
      if (teamId) {
        EventService.notifyCanvasActivity(teamId, {
          section: sectionName,
          status: 'editing',
        }).catch(() => null);
      }
    }
  }, [isReadOnly, teamId, currentUserDisplayName]);

  // Debounced real-time auto-saver (RESTful PUT /teams/:id/canvas)
  const triggerAutoSave = useCallback((updated: ProblemEnquiryCanvasData) => {
    setSyncStatus('saving');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
        
        // Post cross-tab
        channelRef.current?.postMessage({
          type: 'CANVAS_SYNC',
          data: updated,
          sender: currentUserDisplayName,
        });

        // Emit realtime event locally
        emitRealtimeEvent({
          type: 'CANVAS_SYNC',
          teamId,
          data: updated,
          sender: currentUserDisplayName,
        });

        // Persist to REST API backend (which also triggers SSE broadcast to all devices)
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

  const handleExportPPTX = () => {
    setIsExportMenuOpen(false);
    try {
      exportCanvasToPPTX(canvas, {
        teamName: exportMeta?.teamName,
        problemTitle: exportMeta?.problemTitle || canvas.problemStatement?.slice(0, 60) || initialProblemStatement,
        psId: exportMeta?.psId,
        mentorName: exportMeta?.mentorName,
        ...exportMeta,
      });
      toast.success('PowerPoint presentation (.pptx - 7 slides) downloaded!');
    } catch (err) {
      console.error('PPT export error:', err);
      toast.error('Failed to generate PowerPoint export');
    }
  };

  const handleExportWord = () => {
    setIsExportMenuOpen(false);
    try {
      exportCanvasToWordDoc(canvas, {
        teamName: exportMeta?.teamName,
        problemTitle: exportMeta?.problemTitle || canvas.problemStatement?.slice(0, 60) || initialProblemStatement,
        psId: exportMeta?.psId,
        mentorName: exportMeta?.mentorName,
        ...exportMeta,
      });
      toast.success('Word document (.doc) report downloaded!');
    } catch (err) {
      console.error('Word export error:', err);
      toast.error('Failed to generate Word export');
    }
  };

  const handleExportJSON = () => {
    setIsExportMenuOpen(false);
    const exportData = {
      ...canvas,
      _copyright: 'All rights remain with svavas, author, Mr. Mohanakrishna Kalahasthi.',
      _author: 'Mr. Mohanakrishna Kalahasthi',
      _rights_holder: 'svavas',
      _exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `problem-enquiry-canvas-${teamId || 'team'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Canvas exported as JSON with copyright protection');
  };

  const activeEditorsList = Object.values(activeEditors);

  return (
    <div className="w-full space-y-4 font-sans">
      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* 1. TOP HEADER & EXPORT CONTROLS */}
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
              Empirical Innovation Framework • <strong className="text-stone-700">© All rights remain with svavas, author, Mr. Mohanakrishna Kalahasthi.</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
          {/* Live Sync Badge */}
          <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#D8CFBC] text-[10px] sm:text-xs font-semibold text-stone-700">
            <span className={`w-2 h-2 rounded-full ${syncStatus === 'saving' ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
            <span className="text-[10px] sm:text-[11px]">
              {syncStatus === 'saving' ? 'Saving live changes...' : 'Synced Live'}
            </span>
          </div>

          {/* Export Dropdown Menu */}
          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setIsExportMenuOpen((prev) => !prev)}
              className="px-3 sm:px-3.5 py-1.5 rounded-xl border-2 border-[#D8CFBC] bg-[#FAF8F5] hover:bg-[#FAF6F0] text-stone-700 text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
              title="Export Canvas Options"
            >
              <Download className="w-3.5 h-3.5 text-[#1B4332]" />
              <span>Export</span>
              <ChevronDown className={`w-3 h-3 text-stone-400 transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 sm:w-64 bg-white rounded-2xl border-2 border-[#D8CFBC] shadow-xl p-2 z-50 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-stone-400 border-b border-stone-100">
                  Export Options
                </div>

                <button
                  type="button"
                  onClick={handleExportPPTX}
                  className="w-full text-left p-2 rounded-xl hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-105 transition-transform">
                    <Presentation className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-stone-900">PowerPoint (.pptx)</div>
                    <div className="text-[10px] text-stone-500 font-medium">Standard landscape presentation slides</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleExportWord}
                  className="w-full text-left p-2 rounded-xl hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-105 transition-transform">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-stone-900">Word Document (.docx)</div>
                    <div className="text-[10px] text-stone-500 font-medium">Formal research brief & dossier</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="w-full text-left p-2 rounded-xl hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-105 transition-transform">
                    <Download className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-stone-900">JSON Data (.json)</div>
                    <div className="text-[10px] text-stone-500 font-medium">Raw canvas data backup</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* 2. REAL-TIME ACTIVELY EDITING BANNER (MANDATORY REQUIREMENT) */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      {activeEditorsList.length > 0 ? (
        <div className="w-full bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#1B4332] text-white p-3 sm:p-4 rounded-2xl shadow-lg border-2 border-emerald-400 flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white text-[#1B4332] font-black text-xs sm:text-sm flex items-center justify-center shadow-xs">
                {activeEditorsList[0].name.charAt(0).toUpperCase()}
              </div>
              <span className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-amber-400 border-2 border-white animate-ping" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="font-black text-xs sm:text-sm text-white truncate">
                  {activeEditorsList.map((e) => e.name).join(', ')}
                </span>
                <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider bg-white/20 text-white px-2 py-0.5 rounded-full border border-white/30 shrink-0">
                  Editing
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-emerald-100 font-medium mt-0.5 truncate">
                Modifying <strong className="text-white underline">{activeEditorsList.map((e) => e.section).filter(Boolean).join(', ') || 'Canvas'}</strong>
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-black/25 px-3 py-1.5 rounded-xl border border-white/20 text-[11px] font-bold shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            <span>Simultaneous Live Co-Authoring</span>
          </div>
        </div>
      ) : collaboratorNotice ? (
        <div className="w-full bg-emerald-50 text-emerald-900 border-2 border-emerald-300 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between shadow-2xs">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{collaboratorNotice}</span>
          </span>
          <span className="text-[10px] text-emerald-700 font-mono">Live Sync</span>
        </div>
      ) : (
        <div className="w-full bg-[#FAF8F5] border border-[#D8CFBC] px-3.5 sm:px-4 py-2 rounded-2xl text-[10px] sm:text-[11px] text-stone-600 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <span>Live collaborative session active for all team members and mentors.</span>
          </span>
          {canvas.lastUpdatedAt && (
            <span className="text-[10px] text-stone-400 font-mono hidden sm:inline">
              Saved {new Date(canvas.lastUpdatedAt).toLocaleTimeString()}
            </span>
          )}
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* 3. THE PROBLEM ENQUIRY CANVAS GRID */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-[#1E3A1E] p-1 sm:p-2.5 rounded-2xl sm:rounded-3xl shadow-2xl border-2 sm:border-4 border-[#1B4332]">
        <div className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-5 space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">

            {/* ══════════════ LEFT COLUMN (DOWNWARD FLOW) ══════════════ */}
            <div className="flex flex-col space-y-2">

              {/* BOX 1: PROBLEM STATEMENT & DESCRIPTION (WHITE/LIGHT GRAY) */}
              <div className="border-2 border-stone-800 bg-[#F8F9FA] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[130px] sm:min-h-[140px] flex flex-col">
                <h3 className="text-xs sm:text-sm font-black text-stone-900 underline underline-offset-4 decoration-stone-900 uppercase tracking-wide mb-2">
                  Problem Statement & Description
                </h3>
                <textarea
                  value={canvas.problemStatement}
                  disabled={isReadOnly}
                  onFocus={() => notifyTyping('Problem Statement & Description')}
                  onChange={(e) => updateField((prev) => ({ ...prev, problemStatement: e.target.value }), 'Problem Statement & Description')}
                  placeholder="Define problem statement, domain context, core challenges, and primary objectives..."
                  className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-800 resize-none leading-relaxed placeholder:text-stone-400 min-h-[80px] sm:min-h-[90px]"
                />
              </div>

              {/* DOWN ARROW 1 */}
              <div className="flex justify-center sm:justify-end sm:pr-8 py-0.5 sm:py-1">
                <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2193;
                </span>
              </div>

              {/* BOX 2: BREAKDOWN OF PROBLEM AREAS (GREEN 2x2 QUADRANTS / STACKED ON MOBILE) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Breakdown of Problem Areas
                </h4>
                <div className="border-2 border-stone-800 bg-[#A9D08E] rounded-xl shadow-2xs overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y-2 sm:divide-y-0 divide-stone-800">
                    <div className="p-2.5 sm:p-3 min-h-[100px] sm:min-h-[120px] flex flex-col sm:border-r-2 sm:border-b-2 sm:border-stone-800">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Scientific
                      </span>
                      <textarea
                        value={canvas.breakdown.scientific}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Scientific')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, scientific: e.target.value } }), 'Breakdown - Scientific')}
                        placeholder="Scientific inquiry & hypothesis..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3 min-h-[100px] sm:min-h-[120px] flex flex-col sm:border-b-2 sm:border-stone-800">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Technical
                      </span>
                      <textarea
                        value={canvas.breakdown.technical}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Technical')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, technical: e.target.value } }), 'Breakdown - Technical')}
                        placeholder="Technical barriers & tech stack challenges..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3 min-h-[100px] sm:min-h-[120px] flex flex-col sm:border-r-2 sm:border-stone-800">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Functional
                      </span>
                      <textarea
                        value={canvas.breakdown.functional}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Functional')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, functional: e.target.value } }), 'Breakdown - Functional')}
                        placeholder="Functional user requirements & workflows..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3 min-h-[100px] sm:min-h-[120px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Generic
                      </span>
                      <textarea
                        value={canvas.breakdown.generic}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Breakdown - Generic')}
                        onChange={(e) => updateField((prev) => ({ ...prev, breakdown: { ...prev.breakdown, generic: e.target.value } }), 'Breakdown - Generic')}
                        placeholder="Broader context, policy, environmental impact..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* DOWN ARROW 2 */}
              <div className="flex justify-center sm:justify-end sm:pr-8 py-0.5 sm:py-1">
                <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2193;
                </span>
              </div>

              {/* BOX 3: FUNDAMENTAL LAWS, RULES, THEORY LINKED (GOLD 2 COLUMNS / STACKED ON MOBILE) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Fundamental Laws, Rules, Theory Linked
                </h4>
                <div className="border-2 border-stone-800 bg-[#FFE599] rounded-xl shadow-2xs overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y-2 sm:divide-y-0 divide-stone-800 min-h-[120px] sm:min-h-[140px]">
                    <div className="p-2.5 sm:p-3 flex flex-col sm:border-r-2 sm:border-stone-800">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Science
                      </span>
                      <textarea
                        value={canvas.fundamentalLaws.science}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Fundamental Laws - Science')}
                        onChange={(e) => updateField((prev) => ({ ...prev, fundamentalLaws: { ...prev.fundamentalLaws, science: e.target.value } }), 'Fundamental Laws - Science')}
                        placeholder="Physical, chemical, mathematical laws..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3 flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Technology
                      </span>
                      <textarea
                        value={canvas.fundamentalLaws.technology}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Fundamental Laws - Technology')}
                        onChange={(e) => updateField((prev) => ({ ...prev, fundamentalLaws: { ...prev.fundamentalLaws, technology: e.target.value } }), 'Fundamental Laws - Technology')}
                        placeholder="Computer science paradigms, CAP theorem, algorithmic complexity..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ══════════════ RIGHT COLUMN (CROSSWISE INQUIRY FLOW) ══════════════ */}
            <div className="flex flex-col space-y-2">

              {/* BOX 4: RELATED FRAMEWORKS / MATH / LOGIC MODELS (LIGHT BLUE 2 COLUMNS / STACKED ON MOBILE) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Related Frameworks / Math / Logic Models Applicable
                </h4>
                <div className="border-2 border-stone-800 bg-[#BDD7EE] rounded-xl shadow-2xs overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y-2 sm:divide-y-0 divide-stone-800 min-h-[120px] sm:min-h-[140px]">
                    <div className="p-2.5 sm:p-3 flex flex-col sm:border-r-2 sm:border-stone-800">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Science
                      </span>
                      <textarea
                        value={canvas.relatedFrameworks.science}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Related Frameworks - Science')}
                        onChange={(e) => updateField((prev) => ({ ...prev, relatedFrameworks: { ...prev.relatedFrameworks, science: e.target.value } }), 'Related Frameworks - Science')}
                        placeholder="Mathematical formulas, statistical models, physics engines..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3 flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Technology
                      </span>
                      <textarea
                        value={canvas.relatedFrameworks.technology}
                        disabled={isReadOnly}
                        onFocus={() => notifyTyping('Related Frameworks - Technology')}
                        onChange={(e) => updateField((prev) => ({ ...prev, relatedFrameworks: { ...prev.relatedFrameworks, technology: e.target.value } }), 'Related Frameworks - Technology')}
                        placeholder="System frameworks, architectures, protocols, state machines..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* DOWN ARROW 3 */}
              <div className="flex justify-center sm:justify-end sm:pr-8 py-0.5 sm:py-1">
                <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2193;
                </span>
              </div>

              {/* BOX 5: IDENTIFY SIMILAR SOLUTIONS (PEACH/CORAL) */}
              <div className="border-2 border-stone-800 bg-[#F8CBAD] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[110px] sm:min-h-[120px] flex flex-col">
                <h3 className="text-xs sm:text-sm font-black text-stone-900 underline underline-offset-4 decoration-stone-900 mb-1.5">
                  Identify Similar Solutions, Comparable Products
                </h3>
                <textarea
                  value={canvas.similarSolutions}
                  disabled={isReadOnly}
                  onFocus={() => notifyTyping('Identify Similar Solutions')}
                  onChange={(e) => updateField((prev) => ({ ...prev, similarSolutions: e.target.value }), 'Identify Similar Solutions')}
                  placeholder="Analyze prior art, competitor solutions, existing open-source repos, patents..."
                  className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                />
              </div>

              {/* DOWN ARROW 4 */}
              <div className="flex justify-center sm:justify-end sm:pr-8 py-0.5 sm:py-1">
                <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2193;
                </span>
              </div>

              {/* BOX 6: MAP RESOURCES & SUPPORT REQUIREMENTS (GRAY) */}
              <div className="border-2 border-stone-800 bg-[#D1D5DB] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[110px] sm:min-h-[120px] flex flex-col">
                <h3 className="text-xs sm:text-sm font-black text-stone-900 underline underline-offset-4 decoration-stone-900 mb-1.5">
                  Map Resources & Support Requirements
                </h3>
                <textarea
                  value={canvas.resourcesRequirements}
                  disabled={isReadOnly}
                  onFocus={() => notifyTyping('Resources & Requirements')}
                  onChange={(e) => updateField((prev) => ({ ...prev, resourcesRequirements: e.target.value }), 'Resources & Requirements')}
                  placeholder="Hardware sensors, compute credits, test datasets, APIs, faculty mentorship..."
                  className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                />
              </div>

              {/* DOWN ARROW 5 */}
              <div className="flex justify-center sm:justify-end sm:pr-8 py-0.5 sm:py-1">
                <span className="text-lg sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2193;
                </span>
              </div>

              {/* BOX 7: PROPOSED SOLUTION & IMPACT (VIBRANT PINK) */}
              <div className="border-2 border-stone-800 bg-[#FF99CC] rounded-xl p-3 sm:p-4 shadow-2xs min-h-[130px] sm:min-h-[140px] flex flex-col">
                <h3 className="text-xs sm:text-sm font-black text-stone-900 underline underline-offset-4 decoration-stone-900 mb-1.5">
                  Proposed Solution & Impact
                </h3>
                <textarea
                  value={canvas.proposedSolution}
                  disabled={isReadOnly}
                  onFocus={() => notifyTyping('Proposed Solution & Impact')}
                  onChange={(e) => updateField((prev) => ({ ...prev, proposedSolution: e.target.value }), 'Proposed Solution & Impact')}
                  placeholder="State the core hypothesis, engineering architecture, prototype outcomes, and measurable impact..."
                  className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none placeholder:text-stone-700 leading-relaxed font-semibold"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* 4. MANDATORY COPYRIGHT PROTECTION NOTICE (SVAVAS & AUTHOR) */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-[#FAF6F0] border-2 border-[#D8CFBC] rounded-2xl p-4 text-center space-y-1.5 shadow-2xs">
        <div className="flex items-center justify-center gap-2 text-xs font-black text-stone-900">
          <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
          <span>© Intellectual Property & Copyright Notice</span>
          <span className="text-stone-300">•</span>
          <span className="text-[#1B4332]">Sthitih Empirical Innovation Canvas™</span>
        </div>
        <p className="text-xs font-black text-stone-800">
          All rights remain with svavas, author, Mr. Mohanakrishna Kalahasthi.
        </p>
        <p className="text-[10px] text-stone-500 font-medium max-w-2xl mx-auto">
          The Problem Enquiry Canvas architecture, multi-quadrant analytical methodology, theoretical synthesis, and pedagogical framework are proprietary intellectual property. Unauthorized reproduction, institutional derivation, or redistribution without prior written consent is strictly prohibited.
        </p>
      </div>
    </div>
  );
};

export default ProblemEnquiryCanvas;
