import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Save, Sparkles, Download, 
  ShieldCheck, Clock
} from 'lucide-react';
import { toast } from 'react-hot-toast';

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
  onSave?: (data: ProblemEnquiryCanvasData) => Promise<void> | void;
}

export const ProblemEnquiryCanvas: React.FC<ProblemEnquiryCanvasProps> = ({
  teamId,
  eventId: _eventId,
  initialData,
  initialProblemStatement = '',
  isReadOnly = false,
  currentUserDisplayName = 'Team Member',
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
  const channelRef = useRef<BroadcastChannel | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize BroadcastChannel for live real-time sync across tabs/windows
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const channel = new BroadcastChannel(broadcastChannelName);
        channelRef.current = channel;

        channel.onmessage = (event) => {
          if (event.data?.type === 'CANVAS_SYNC') {
            const incomingData = event.data.data;
            const editorName = event.data.sender || 'A teammate';
            setCanvas(incomingData);
            setCollaboratorNotice(`${editorName} updated the canvas live`);
            setSyncStatus('live');
            setTimeout(() => setCollaboratorNotice(null), 3500);
            setTimeout(() => setSyncStatus('synced'), 1500);
          }
        };
      }
    } catch (err) {
      console.warn('BroadcastChannel error:', err);
    }

    return () => {
      channelRef.current?.close();
    };
  }, [broadcastChannelName]);

  // Listen for storage event as fallback
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === storageKey && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setCanvas(parsed);
          setSyncStatus('live');
          setTimeout(() => setSyncStatus('synced'), 1500);
        } catch (err) {
          console.warn('Storage sync error:', err);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageKey]);

  // Debounced auto-saver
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

        if (onSave) {
          await onSave(updated);
        }
        setSyncStatus('synced');
      } catch (err) {
        console.error('Canvas save error:', err);
        setSyncStatus('synced');
      }
    }, 600);
  }, [storageKey, currentUserDisplayName, onSave]);

  const updateField = (updater: (prev: ProblemEnquiryCanvasData) => ProblemEnquiryCanvasData) => {
    if (isReadOnly) return;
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

  const handleManualSave = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(canvas));
      channelRef.current?.postMessage({
        type: 'CANVAS_SYNC',
        data: canvas,
        sender: currentUserDisplayName,
      });
      if (onSave) onSave(canvas);
      toast.success('Problem Enquiry Canvas saved successfully!');
      setSyncStatus('synced');
    } catch (e) {
      toast.error('Failed to save canvas');
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(canvas, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `problem-enquiry-canvas-${teamId || 'team'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Canvas exported as JSON');
  };

  return (
    <div className="w-full space-y-4">
      {/* CANVAS STATUS & ACTION HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-[#D8CFBC] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black text-stone-900 uppercase tracking-wide">
                Problem Enquiry Canvas
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                Live Shared Workspace
              </span>
            </div>
            <p className="text-xs text-stone-500 font-medium">
              Collaborative multi-user framework • Shared live for Team Leader & Team Members
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Live Sync Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-700">
            <span className={`w-2 h-2 rounded-full ${syncStatus === 'saving' ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
            <span className="text-[11px]">
              {syncStatus === 'saving' ? 'Saving live changes...' : 'Synced in Realtime'}
            </span>
          </div>

          {collaboratorNotice && (
            <span className="text-xs font-bold text-[#1B4332] bg-[#E2ECE9] px-2.5 py-1 rounded-lg animate-pulse">
              {collaboratorNotice}
            </span>
          )}

          <button
            type="button"
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] hover:bg-stone-100 text-stone-700 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
            title="Export Canvas JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {!isReadOnly && (
            <button
              type="button"
              onClick={handleManualSave}
              className="px-4 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Canvas</span>
            </button>
          )}
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════ */}
      {/* THE PROBLEM ENQUIRY CANVAS (EXACT DESIGN, BORDERS, ARROWS & COLORS) */}
      {/* ═════════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-[#1E3A1E] p-1.5 sm:p-2 rounded-2xl shadow-2xl border-4 border-[#1B4332]">
        <div className="bg-white rounded-xl p-3 sm:p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">

            {/* ══════════════ LEFT COLUMN (DOWNWARD FLOW) ══════════════ */}
            <div className="flex flex-col space-y-2">

              {/* BOX 1: PROBLEM STATEMENT & DESCRIPTION (WHITE/LIGHT GRAY) */}
              <div className="border-2 border-stone-800 bg-[#F8F9FA] rounded-md p-3 sm:p-4 shadow-2xs min-h-[140px] flex flex-col">
                <h3 className="text-xs sm:text-sm font-black text-stone-900 underline underline-offset-4 decoration-stone-900 uppercase tracking-wide mb-2">
                  Problem Statement & Description
                </h3>
                <textarea
                  value={canvas.problemStatement}
                  disabled={isReadOnly}
                  onChange={(e) => updateField((prev) => ({ ...prev, problemStatement: e.target.value }))}
                  placeholder="Define problem statement, domain context, core challenges, and primary objectives..."
                  className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-800 resize-none leading-relaxed placeholder:text-stone-400 min-h-[90px]"
                />
              </div>

              {/* DOWN ARROW 1 */}
              <div className="flex justify-end pr-8 py-1">
                <span className="text-xl sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2193;
                </span>
              </div>

              {/* BOX 2: BREAKDOWN OF PROBLEM AREAS (GREEN 2x2 QUADRANTS) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Breakdown of Problem Areas
                </h4>
                <div className="border-2 border-stone-800 bg-[#A9D08E] rounded-md shadow-2xs overflow-hidden">
                  <div className="grid grid-cols-2 divide-x-2 divide-y-2 divide-stone-800">
                    {/* Scientific */}
                    <div className="p-2.5 sm:p-3 min-h-[120px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Scientific
                      </span>
                      <textarea
                        value={canvas.breakdown.scientific}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          breakdown: { ...prev.breakdown, scientific: e.target.value },
                        }))}
                        placeholder="Scientific inquiry & hypothesis..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>

                    {/* Technical */}
                    <div className="p-2.5 sm:p-3 min-h-[120px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Technical
                      </span>
                      <textarea
                        value={canvas.breakdown.technical}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          breakdown: { ...prev.breakdown, technical: e.target.value },
                        }))}
                        placeholder="Architecture, protocols, stacks..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>

                    {/* Functional */}
                    <div className="p-2.5 sm:p-3 min-h-[120px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Functional
                      </span>
                      <textarea
                        value={canvas.breakdown.functional}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          breakdown: { ...prev.breakdown, functional: e.target.value },
                        }))}
                        placeholder="User flows, operations, workflows..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>

                    {/* Generic */}
                    <div className="p-2.5 sm:p-3 min-h-[120px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Generic
                      </span>
                      <textarea
                        value={canvas.breakdown.generic}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          breakdown: { ...prev.breakdown, generic: e.target.value },
                        }))}
                        placeholder="Environmental, social, general aspects..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* DOWN ARROW 2 */}
              <div className="flex justify-end pr-8 py-1">
                <span className="text-xl sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2193;
                </span>
              </div>

              {/* BOX 3: FUNDAMENTAL LAWS, RULES, THEORY LINKED (YELLOW/GOLD 2-COL) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Fundamental Laws, Rules, Theory Linked
                </h4>
                <div className="border-2 border-stone-800 bg-[#FFE599] rounded-md shadow-2xs overflow-hidden">
                  <div className="grid grid-cols-2 divide-x-2 divide-stone-800">
                    {/* Science */}
                    <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Science
                      </span>
                      <textarea
                        value={canvas.fundamentalLaws.science}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          fundamentalLaws: { ...prev.fundamentalLaws, science: e.target.value },
                        }))}
                        placeholder="Thermodynamics, physics, natural laws..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>

                    {/* Technology */}
                    <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Technology
                      </span>
                      <textarea
                        value={canvas.fundamentalLaws.technology}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          fundamentalLaws: { ...prev.fundamentalLaws, technology: e.target.value },
                        }))}
                        placeholder="Algorithms, computational complexity..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT ARROW CONNECTING BOTTOM-LEFT TO BOTTOM-RIGHT */}
              <div className="flex justify-end pr-3 py-1">
                <span className="text-2xl sm:text-3xl font-black text-[#783F04] select-none leading-none">
                  &#x2794;
                </span>
              </div>

            </div>

            {/* ══════════════ RIGHT COLUMN (UPWARD FLOW) ══════════════ */}
            <div className="flex flex-col space-y-2">

              {/* BOX 7: PROPOSED SOLUTION & IMPACT (BRIGHT PINK) */}
              <div className="border-2 border-stone-800 bg-[#FF99CC] rounded-md p-3 sm:p-4 shadow-2xs min-h-[140px] flex flex-col">
                <h3 className="text-xs sm:text-sm font-black text-stone-900 underline underline-offset-4 decoration-stone-900 uppercase tracking-wide mb-2">
                  Proposed Solution & Impact
                </h3>
                <textarea
                  value={canvas.proposedSolution}
                  disabled={isReadOnly}
                  onChange={(e) => updateField((prev) => ({ ...prev, proposedSolution: e.target.value }))}
                  placeholder="Summarize the core innovation, target deliverables, measurable impact, and novelty..."
                  className="w-full flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-stone-900 resize-none leading-relaxed placeholder:text-stone-700 min-h-[90px]"
                />
              </div>

              {/* UP ARROW 3 */}
              <div className="flex justify-start pl-8 py-1">
                <span className="text-xl sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2191;
                </span>
              </div>

              {/* BOX 6: MAP RESOURCES & SUPPORT REQUIREMENTS (GRAY) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Map resources & support requirements
                </h4>
                <div className="border-2 border-stone-800 bg-[#AEAAAA] rounded-md p-3 shadow-2xs min-h-[105px] flex flex-col">
                  <textarea
                    value={canvas.resourcesRequirements}
                    disabled={isReadOnly}
                    onChange={(e) => updateField((prev) => ({ ...prev, resourcesRequirements: e.target.value }))}
                    placeholder="Hardware, cloud credits, sensor kits, datasets, APIs, faculty mentorship..."
                    className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-950 resize-none placeholder:text-stone-700 leading-snug min-h-[75px]"
                  />
                </div>
              </div>

              {/* UP ARROW 2 */}
              <div className="flex justify-start pl-8 py-1">
                <span className="text-xl sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2191;
                </span>
              </div>

              {/* BOX 5: IDENTIFY SIMILAR SOLUTIONS, COMPARABLE PRODUCTS (PEACH/ORANGE) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Identify Similar Solutions, Comparable Products
                </h4>
                <div className="border-2 border-stone-800 bg-[#F8CBAD] rounded-md p-3 shadow-2xs min-h-[105px] flex flex-col">
                  <textarea
                    value={canvas.similarSolutions}
                    disabled={isReadOnly}
                    onChange={(e) => updateField((prev) => ({ ...prev, similarSolutions: e.target.value }))}
                    placeholder="Existing commercial solutions, patents, open-source repos, benchmarks..."
                    className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-950 resize-none placeholder:text-stone-700 leading-snug min-h-[75px]"
                  />
                </div>
              </div>

              {/* UP ARROW 1 */}
              <div className="flex justify-start pl-8 py-1">
                <span className="text-xl sm:text-2xl font-black text-[#783F04] select-none leading-none">
                  &#x2191;
                </span>
              </div>

              {/* BOX 4: RELATED FRAMEWORK / MATH/ LOGIC MODELS APPLICABLE (LIGHT BLUE 2-COL) */}
              <div>
                <h4 className="text-center font-black text-xs sm:text-sm text-stone-900 mb-1">
                  Related Framework / Math/ Logic Models Applicable
                </h4>
                <div className="border-2 border-stone-800 bg-[#BDD7EE] rounded-md shadow-2xs overflow-hidden">
                  <div className="grid grid-cols-2 divide-x-2 divide-stone-800">
                    {/* Science */}
                    <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Science
                      </span>
                      <textarea
                        value={canvas.relatedFrameworks.science}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          relatedFrameworks: { ...prev.relatedFrameworks, science: e.target.value },
                        }))}
                        placeholder="Mathematical models, formulas, equations..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>

                    {/* Technology */}
                    <div className="p-2.5 sm:p-3 min-h-[110px] flex flex-col">
                      <span className="text-[11px] sm:text-xs font-black text-stone-900 underline underline-offset-2 mb-1.5 block">
                        Technology
                      </span>
                      <textarea
                        value={canvas.relatedFrameworks.technology}
                        disabled={isReadOnly}
                        onChange={(e) => updateField((prev) => ({
                          ...prev,
                          relatedFrameworks: { ...prev.relatedFrameworks, technology: e.target.value },
                        }))}
                        placeholder="Logic models, state machines, architectural patterns..."
                        className="w-full flex-1 bg-transparent border-0 outline-none text-[11px] sm:text-xs font-medium text-stone-900 resize-none placeholder:text-stone-600 leading-snug"
                      />
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* FOOTER METADATA */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-stone-500 font-semibold px-2">
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-stone-400" />
          <span>
            {canvas.lastUpdatedAt
              ? `Last updated: ${new Date(canvas.lastUpdatedAt).toLocaleTimeString()} by ${canvas.lastUpdatedBy || 'Team'}`
              : 'Auto-saves live as you type'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Synchronized for all members of Team {teamId ? `#${teamId.slice(0, 8)}` : ''}</span>
        </div>
      </div>
    </div>
  );
};

export default ProblemEnquiryCanvas;
