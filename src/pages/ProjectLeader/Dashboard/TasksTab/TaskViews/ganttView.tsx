// @/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/ganttView.tsx
import React, { useState, useMemo, useEffect } from "react";
import {
  ChevronRight,
  ChevronDown,
  Sliders,
  Layers,
} from "lucide-react";
import { Task, CSF } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

interface GanttViewProps {
  tasks: Task[];
  csfs: CSF[];
  activeCharter?: any;
  colors: any;
  handleTaskClick: (taskId: string) => Promise<void>;
}

type TimelineScale = "days" | "weeks" | "months";

interface HierarchyNode {
  id: string;
  type: "project" | "csf" | "kra" | "subkra" | "task";
  title: string;
  weight?: number;
  startDate?: string;
  deadline?: string;
  status?: string;
  assignee?: string;
  level: number;
  parentId?: string;
  children: HierarchyNode[];
  taskRef?: Task;
}

export const GanttView: React.FC<GanttViewProps> = ({
  tasks,
  csfs,
  activeCharter,
  colors: _colors,
  handleTaskClick,
}) => {
  const [scale, setScale] = useState<TimelineScale>("weeks");
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  // Kanban status colors matching Kanban Board
  const statusColors: Record<string, string> = {
    assigned: "#E3C565",
    accepted: "#FA9D5A",
    "in-progress": "#8FA4B3",
    submitted: "#A3C9A8",
    "under-review": "#D99B82",
    completed: "#2D6A4F",
    blocked: "#E07A5F",
    "blocker-pending": "#F4A261",
    negotiation: "#E9C46A",
    missed: "#E76F51",
    failed: "#A5A58D",
    rejected: "#C08A8A",
  };

  // 1. Build the full tree hierarchy
  const hierarchy = useMemo(() => {
    const root: HierarchyNode = {
      id: "root-project",
      type: "project",
      title: activeCharter?.projectName || "Project Tasks Root",
      level: 0,
      children: [],
    };

    // Helper to find tasks that belong to a specific category (using robust ID & Name matching)
    const getTasksFor = (csfId: string, csfName?: string, kraId?: string, subKraId?: string) => {
      return tasks.filter((t) => {
        // Resolve database CSF name for mapping fallback
        const dbCsfName = csfs.find((cf) => cf.id === t.csfId)?.name || "";

        const matchesCSF = 
          String(t.csfId) === String(csfId) ||
          (csfName && String(dbCsfName).trim().toLowerCase() === String(csfName).trim().toLowerCase()) ||
          (csfName && t.csfName && String(t.csfName).trim().toLowerCase() === String(csfName).trim().toLowerCase());

        const matchesKRA = kraId ? String(t.kraId) === String(kraId) : !t.kraId;
        const matchesSubKRA = subKraId ? String(t.subKraId) === String(subKraId) : !t.subKraId;
        
        if (subKraId) return matchesCSF && matchesSubKRA;
        if (kraId) return matchesCSF && matchesKRA && !t.subKraId;
        return matchesCSF && !t.kraId && !t.subKraId;
      });
    };

    // If active charter exists, build according to its CSF -> KRA -> SubKRA tree
    if (activeCharter?.csfs && activeCharter.csfs.length > 0) {
      activeCharter.csfs.forEach((c: any, csfIdx: number) => {
        const csfId = c.id || c.objectiveId || `csf-fallback-${csfIdx}`;
        const csfName = c.objective || c.name || "";
        const csfNode: HierarchyNode = {
          id: `csf-${csfId}`,
          type: "csf",
          title: csfName || `CSF ${csfIdx + 1}`,
          weight: c.weight,
          level: 1,
          parentId: "root-project",
          children: [],
        };

        // Tasks directly under CSF (no KRA, no SubKRA)
        const csfDirectTasks = getTasksFor(csfId, csfName);
        csfDirectTasks.forEach((task) => {
          csfNode.children.push({
            id: task.id,
            type: "task",
            title: task.title,
            startDate: task.startDate,
            deadline: task.deadline,
            status: task.status,
            assignee: task.assignee,
            level: 2,
            parentId: csfNode.id,
            children: [],
            taskRef: task,
          });
        });

        // Loop KRAs
        if (c.kras && c.kras.length > 0) {
          c.kras.forEach((k: any, kraIdx: number) => {
            const kraNode: HierarchyNode = {
              id: `kra-${k.id || kraIdx}`,
              type: "kra",
              title: k.title || k.description || `KRA ${kraIdx + 1}`,
              weight: k.weight,
              level: 2,
              parentId: csfNode.id,
              children: [],
            };

            // Tasks directly under KRA (no SubKRA)
            const kraDirectTasks = getTasksFor(csfId, csfName, k.id);
            kraDirectTasks.forEach((task) => {
              kraNode.children.push({
                id: task.id,
                type: "task",
                title: task.title,
                startDate: task.startDate,
                deadline: task.deadline,
                status: task.status,
                assignee: task.assignee,
                level: 3,
                parentId: kraNode.id,
                children: [],
                taskRef: task,
              });
            });

            // Loop SubKRAs
            if (k.subKras && k.subKras.length > 0) {
              k.subKras.forEach((sk: any, skIdx: number) => {
                const subKraNode: HierarchyNode = {
                  id: `subkra-${sk.id || skIdx}`,
                  type: "subkra",
                  title: sk.title || sk.description || `Sub-KRA ${skIdx + 1}`,
                  weight: sk.weight,
                  level: 3,
                  parentId: kraNode.id,
                  children: [],
                };

                // Tasks under SubKRA
                const subKraTasks = getTasksFor(csfId, csfName, k.id, sk.id);
                subKraTasks.forEach((task) => {
                  subKraNode.children.push({
                    id: task.id,
                    type: "task",
                    title: task.title,
                    startDate: task.startDate,
                    deadline: task.deadline,
                    status: task.status,
                    assignee: task.assignee,
                    level: 4,
                    parentId: subKraNode.id,
                    children: [],
                    taskRef: task,
                  });
                });

                if (subKraNode.children.length > 0 || sk.title?.trim()) {
                  kraNode.children.push(subKraNode);
                }
              });
            }

            if (kraNode.children.length > 0 || k.title?.trim() || k.description?.trim()) {
              csfNode.children.push(kraNode);
            }
          });
        }

        if (csfNode.children.length > 0) {
          root.children.push(csfNode);
        }
      });
    }

    // Add remaining tasks that didn't match any active CSF/KRA mapping
    const mappedTaskIds = new Set<string>();
    const collectMappedIds = (node: HierarchyNode) => {
      if (node.type === "task") mappedTaskIds.add(node.id);
      node.children.forEach(collectMappedIds);
    };
    root.children.forEach(collectMappedIds);

    const unmappedTasks = tasks.filter((t) => !mappedTaskIds.has(t.id));
    if (unmappedTasks.length > 0) {
      const generalCSFNode: HierarchyNode = {
        id: "csf-general",
        type: "csf",
        title: "General Tasks",
        level: 1,
        parentId: "root-project",
        children: [],
      };

      unmappedTasks.forEach((task) => {
        generalCSFNode.children.push({
          id: task.id,
          type: "task",
          title: task.title,
          startDate: task.startDate,
          deadline: task.deadline,
          status: task.status,
          assignee: task.assignee,
          level: 2,
          parentId: generalCSFNode.id,
          children: [],
          taskRef: task,
        });
      });

      root.children.push(generalCSFNode);
    }

    // Recursively compute start and end dates for parent elements based on child ranges
    const computeDates = (node: HierarchyNode): { start?: Date; end?: Date } => {
      if (node.type === "task" && node.startDate && node.deadline) {
        return {
          start: new Date(node.startDate),
          end: new Date(node.deadline),
        };
      }

      let minStart: Date | undefined;
      let maxEnd: Date | undefined;

      node.children.forEach((child) => {
        const { start, end } = computeDates(child);
        if (start) {
          if (!minStart || start < minStart) minStart = start;
        }
        if (end) {
          if (!maxEnd || end > maxEnd) maxEnd = end;
        }
      });

      if (minStart) node.startDate = minStart.toISOString().split("T")[0];
      if (maxEnd) node.deadline = maxEnd.toISOString().split("T")[0];

      return { start: minStart, end: maxEnd };
    };

    computeDates(root);

    // Pruning pass: recursively remove any parent nodes that don't contain any tasks
    const pruneTree = (node: HierarchyNode): boolean => {
      if (node.type === "task") return true;
      node.children = node.children.filter(pruneTree);
      return node.children.length > 0;
    };
    root.children = root.children.filter(pruneTree);

    return root;
  }, [tasks, activeCharter, csfs]);

  // Initialize expanded state on mount
  useEffect(() => {
    const initial: Record<string, boolean> = {};
    const traverse = (node: HierarchyNode) => {
      initial[node.id] = true;
      node.children.forEach(traverse);
    };
    traverse(hierarchy);
    setExpandedNodes(initial);
  }, [hierarchy]);

  // 2. Flatten structure horizontally to render as Task Rows with parent references
  const flatTaskRows = useMemo(() => {
    const rows: Array<{
      id: string;
      task: Task;
      csf: { id: string; title: string; weight?: number };
      kra?: { id: string; title: string; weight?: number };
      subKra?: { id: string; title: string; weight?: number };
      isFirstForCSF: boolean;
      isFirstForKRA: boolean;
      isFirstForSubKRA: boolean;
    }> = [];

    let lastCSFId = "";
    let lastKRAId = "";
    let lastSubKRAId = "";

    const traverse = (
      node: HierarchyNode,
      csfNode: any,
      kraNode: any,
      subKraNode: any
    ) => {
      const isCSFExpanded = expandedNodes[csfNode?.id] !== false;
      const isKRAExpanded = !kraNode || expandedNodes[kraNode?.id] !== false;
      const isSubKRAExpanded = !subKraNode || expandedNodes[subKraNode?.id] !== false;

      if (!isCSFExpanded || !isKRAExpanded || !isSubKRAExpanded) {
        return;
      }

      if (node.type === "task" && node.taskRef) {
        const isFirstCSF = csfNode.id !== lastCSFId;
        const isFirstKRA = kraNode ? (kraNode.id !== lastKRAId || isFirstCSF) : false;
        const isFirstSubKRA = subKraNode ? (subKraNode.id !== lastSubKRAId || isFirstKRA) : false;

        if (isFirstCSF) lastCSFId = csfNode.id;
        if (kraNode && isFirstKRA) lastKRAId = kraNode.id;
        if (subKraNode && isFirstSubKRA) lastSubKRAId = subKraNode.id;

        rows.push({
          id: node.id,
          task: node.taskRef,
          csf: { id: csfNode.id, title: csfNode.title, weight: csfNode.weight },
          kra: kraNode ? { id: kraNode.id, title: kraNode.title, weight: kraNode.weight } : undefined,
          subKra: subKraNode ? { id: subKraNode.id, title: subKraNode.title, weight: subKraNode.weight } : undefined,
          isFirstForCSF: isFirstCSF,
          isFirstForKRA: isFirstKRA,
          isFirstForSubKRA: isFirstSubKRA,
        });
      }

      node.children.forEach((child) => {
        let nextCSF = csfNode;
        let nextKRA = kraNode;
        let nextSubKRA = subKraNode;

        if (node.type === "csf") nextCSF = node;
        else if (node.type === "kra") nextKRA = node;
        else if (node.type === "subkra") nextSubKRA = node;

        traverse(child, nextCSF, nextKRA, nextSubKRA);
      });
    };

    hierarchy.children.forEach((csfChild) => {
      traverse(csfChild, csfChild, null, null);
    });

    return rows;
  }, [hierarchy, expandedNodes]);

  // 3. Dynamic Column Visibility
  const hasAnyKRA = useMemo(() => flatTaskRows.some((row) => !!row.kra), [flatTaskRows]);
  const hasAnySubKRA = useMemo(() => flatTaskRows.some((row) => !!row.subKra), [flatTaskRows]);

  const colWidths = useMemo(() => ({
    goal: 35,
    csf: 140,
    kra: hasAnyKRA ? 140 : 0,
    subKra: hasAnySubKRA ? 140 : 0,
    task: 185,
  }), [hasAnyKRA, hasAnySubKRA]);

  const totalWBSWidth = useMemo(() => {
    return colWidths.goal + colWidths.csf + colWidths.kra + colWidths.subKra + colWidths.task;
  }, [colWidths]);

  // 4. Find global date bounds for the timeline
  const { minDate, maxDate, totalDays } = useMemo(() => {
    let min = new Date();
    let max = new Date();
    max.setDate(max.getDate() + 30); // Default window

    let hasValidDates = false;
    tasks.forEach((t) => {
      if (t.startDate && t.deadline) {
        const start = new Date(t.startDate);
        const end = new Date(t.deadline);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          if (!hasValidDates) {
            min = start;
            max = end;
            hasValidDates = true;
          } else {
            if (start < min) min = start;
            if (end > max) max = end;
          }
        }
      }
    });

    // Add padding days around bounds
    min = new Date(min.getTime() - 3 * 24 * 60 * 60 * 1000);
    max = new Date(max.getTime() + 7 * 24 * 60 * 60 * 1000);

    const diff = Math.ceil((max.getTime() - min.getTime()) / (1000 * 60 * 60 * 24));

    return { minDate: min, maxDate: max, totalDays: diff || 30 };
  }, [tasks]);

  // 5. Generate columns for timeline header based on scale
  const timelineColumns = useMemo(() => {
    const cols: Array<{ label: string; subLabel: string; key: string; date: Date }> = [];
    const current = new Date(minDate);

    if (scale === "days") {
      for (let i = 0; i < totalDays; i++) {
        cols.push({
          label: current.toLocaleDateString("en-US", { weekday: "short" }).substring(0, 1),
          subLabel: String(current.getDate()),
          key: `day-${i}-${current.getTime()}`,
          date: new Date(current),
        });
        current.setDate(current.getDate() + 1);
      }
    } else if (scale === "weeks") {
      const weeksCount = Math.ceil(totalDays / 7);
      for (let i = 0; i < weeksCount; i++) {
        cols.push({
          label: `W${i + 1}`,
          subLabel: current.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          key: `week-${i}-${current.getTime()}`,
          date: new Date(current),
        });
        current.setDate(current.getDate() + 7);
      }
    } else if (scale === "months") {
      const monthsSet = new Set<string>();
      let temp = new Date(minDate);
      while (temp <= maxDate) {
        const key = `${temp.getFullYear()}-${temp.getMonth()}`;
        if (!monthsSet.has(key)) {
          monthsSet.add(key);
          cols.push({
            label: temp.toLocaleDateString("en-US", { month: "short" }),
            subLabel: String(temp.getFullYear()),
            key: `month-${key}-${temp.getTime()}`,
            date: new Date(temp),
          });
        }
        temp.setMonth(temp.getMonth() + 1);
      }
    }
    return cols;
  }, [minDate, maxDate, totalDays, scale]);

  const colWidth = scale === "days" ? 42 : scale === "weeks" ? 85 : 130;

  // 6. Helper to calculate left offset and width of bar in timeline px
  const getBarLayout = (startStr?: string, endStr?: string) => {
    if (!startStr || !endStr) return { left: 0, width: 0 };
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return { left: 0, width: 0 };

    const offsetMs = start.getTime() - minDate.getTime();
    const durationMs = end.getTime() - start.getTime();

    const offsetDays = offsetMs / (1000 * 60 * 60 * 24);
    const durationDays = Math.max(1, durationMs / (1000 * 60 * 60 * 24) + 1);

    let left = 0;
    let width = 0;

    if (scale === "days") {
      left = offsetDays * colWidth;
      width = durationDays * colWidth;
    } else if (scale === "weeks") {
      left = (offsetDays / 7) * colWidth;
      width = (durationDays / 7) * colWidth;
    } else if (scale === "months") {
      left = (offsetDays / 30.4) * colWidth;
      width = (durationDays / 30.4) * colWidth;
    }

    return { left, width };
  };

  const toggleExpand = (id: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [id]: prev[id] === false,
    }));
  };

  const todayOffset = useMemo(() => {
    const today = new Date();
    if (today < minDate || today > maxDate) return -1;
    const diffDays = (today.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24);
    if (scale === "days") return diffDays * colWidth;
    if (scale === "weeks") return (diffDays / 7) * colWidth;
    return (diffDays / 30.4) * colWidth;
  }, [minDate, maxDate, scale, colWidth]);

  return (
    <div className="w-full bg-[#FAF7F5] border border-[#B8A790]/25 rounded-2xl overflow-hidden shadow-sm flex flex-col h-[calc(100vh-250px)]">
      {/* Gantt View Controls */}
      <div className="px-6 py-4 bg-white border-b border-[#B8A790]/20 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2 text-[#1B4332]">
          <Layers size={18} />
          <span className="text-sm font-black uppercase tracking-wider">Gantt Schedule Explorer</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 font-semibold flex items-center gap-1"><Sliders size={13} /> Timeline Scale:</span>
          <div className="bg-gray-150/75 p-0.5 rounded-lg flex border border-gray-200">
            {(["days", "weeks", "months"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setScale(s)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wide transition-all ${
                  scale === s
                    ? "bg-[#2D6A4F] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid Container */}
      <div className="flex-1 overflow-auto relative select-none">
        {/* Row Container */}
        <div className="min-w-max">
          {/* Header Row */}
          <div className="flex items-stretch border-b border-[#B8A790]/20 bg-gray-50/75 h-[48px] sticky top-0 z-20">
            {/* Horizontal Column WBS Headers */}
            <div 
              style={{ width: `${totalWBSWidth}px` }} 
              className="sticky left-0 z-30 bg-gray-50 border-r border-[#B8A790]/20 flex items-stretch h-full"
            >
              <div 
                style={{ width: `${colWidths.goal}px` }} 
                className="border-r border-[#B8A790]/15 flex items-center justify-center bg-gray-100/60"
              >
                <span className="text-[9px] font-black uppercase text-gray-550 [writing-mode:vertical-lr] rotate-180">Goal</span>
              </div>
              <div 
                style={{ width: `${colWidths.csf}px` }} 
                className="border-r border-[#B8A790]/15 px-2 flex items-center"
              >
                <span className="text-[9px] font-black uppercase text-gray-550">Critical Success Factor</span>
              </div>
              {hasAnyKRA && (
                <div 
                  style={{ width: `${colWidths.kra}px` }} 
                  className="border-r border-[#B8A790]/15 px-2 flex items-center"
                >
                  <span className="text-[9px] font-black uppercase text-gray-550">Accountability (KRA)</span>
                </div>
              )}
              {hasAnySubKRA && (
                <div 
                  style={{ width: `${colWidths.subKra}px` }} 
                  className="border-r border-[#B8A790]/15 px-2 flex items-center"
                >
                  <span className="text-[9px] font-black uppercase text-gray-550">Sub-KRA</span>
                </div>
              )}
              <div 
                style={{ width: `${colWidths.task}px` }} 
                className="px-2 flex items-center"
              >
                <span className="text-[9px] font-black uppercase text-gray-550">Task Name</span>
              </div>
            </div>

            {/* Calendar Header Columns */}
            <div className="flex relative flex-1">
              {timelineColumns.map((col) => (
                <div
                  key={col.key}
                  style={{ width: `${colWidth}px` }}
                  className="flex-shrink-0 border-r border-[#B8A790]/10 flex flex-col justify-center items-center h-full px-1"
                >
                  <span className="text-[9px] font-bold text-gray-400 uppercase">{col.label}</span>
                  <span className="text-[10px] font-black text-gray-700 mt-0.5">{col.subLabel}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Body Rows */}
          <div className="relative">
            {/* Today Line Indicator */}
            {todayOffset >= 0 && (
              <div 
                className="absolute top-0 bottom-0 w-[1.5px] bg-[#CC4400] z-10 pointer-events-none"
                style={{ left: `calc(${totalWBSWidth}px + ${todayOffset}px)` }}
              >
                <div className="bg-[#CC4400] text-white text-[8px] px-1 py-0.5 rounded font-black absolute top-0 left-1/2 transform -translate-x-1/2 shadow">
                  TODAY
                </div>
              </div>
            )}

            {flatTaskRows.map((row, idx) => {
              const { left, width } = getBarLayout(row.task.startDate, row.task.deadline);
              const isFirstRow = idx === 0;
              const isLastRow = idx === flatTaskRows.length - 1;

              // Expand states
              const isCSFExpanded = expandedNodes[row.csf.id] !== false;
              const isKRAExpanded = !row.kra || expandedNodes[row.kra.id] !== false;
              const isSubKRAExpanded = !row.subKra || expandedNodes[row.subKra.id] !== false;

              // Border classes
              let borderClass = "border-t border-gray-150/40";
              if (row.isFirstForCSF) {
                borderClass = "border-t-2 border-[#1B4332]/30";
              } else if (row.isFirstForKRA) {
                borderClass = "border-t border-[#2D6A4F]/25";
              } else if (row.isFirstForSubKRA) {
                borderClass = "border-t border-[#52B788]/20";
              }

              return (
                <div 
                  key={row.id} 
                  className={`flex items-stretch hover:bg-gray-50/30 group h-[46px] ${borderClass}`}
                >
                  {/* Goal column (bracket imitating sketch) */}
                  <div 
                    style={{ width: `${colWidths.goal}px` }} 
                    className="sticky left-0 z-10 bg-white border-r border-gray-200/80 flex items-center justify-center bg-gray-50/20"
                  >
                    <div 
                      className={`w-[3px] h-full bg-[#1B4332]/40 relative ${
                        isFirstRow ? "rounded-t-full border-t-4 border-[#1B4332]" : ""
                      } ${
                        isLastRow ? "rounded-b-full border-b-4 border-[#1B4332]" : ""
                      }`} 
                    />
                  </div>

                  {/* CSF column (horizontal bracket block) */}
                  <div 
                    style={{ left: `${colWidths.goal}px`, width: `${colWidths.csf}px` }} 
                    className="sticky z-10 bg-white border-r border-gray-200/80 px-2.5 flex items-center overflow-hidden"
                  >
                    {row.isFirstForCSF && (
                      <div className="flex items-stretch h-full w-full py-1">
                        <button
                          onClick={() => toggleExpand(row.csf.id)}
                          className="mr-1.5 p-0.5 rounded hover:bg-gray-100 text-[#1B4332] self-center flex-shrink-0"
                        >
                          {isCSFExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                        </button>
                        <div className="w-1 border-l-2 border-t border-b border-[#1B4332] rounded-l-sm mr-1.5" />
                        <div className="flex-1 text-[11px] font-black text-[#1B4332] line-clamp-2 self-center leading-tight">
                          {row.csf.title}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* KRA column (horizontal bracket block) */}
                  {hasAnyKRA && (
                    <div 
                      style={{ left: `${colWidths.goal + colWidths.csf}px`, width: `${colWidths.kra}px` }} 
                      className="sticky z-10 bg-white border-r border-gray-200/80 px-2.5 flex items-center overflow-hidden"
                    >
                      {row.isFirstForKRA && row.kra && (
                        <div className="flex items-stretch h-full w-full py-1">
                          <button
                            onClick={() => toggleExpand(row.kra!.id)}
                            className="mr-1.5 p-0.5 rounded hover:bg-gray-100 text-[#2D6A4F] self-center flex-shrink-0"
                          >
                            {isKRAExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                          </button>
                          <div className="w-1 border-l-2 border-t border-b border-[#2D6A4F] rounded-l-sm mr-1.5" />
                          <div className="flex-1 text-[11px] font-black text-[#2D6A4F] line-clamp-2 self-center leading-tight">
                            {row.kra.title}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SubKRA column (horizontal bracket block) */}
                  {hasAnySubKRA && (
                    <div 
                      style={{ left: `${colWidths.goal + colWidths.csf + colWidths.kra}px`, width: `${colWidths.subKra}px` }} 
                      className="sticky z-10 bg-white border-r border-gray-200/80 px-2.5 flex items-center overflow-hidden"
                    >
                      {row.isFirstForSubKRA && row.subKra && (
                        <div className="flex items-stretch h-full w-full py-1">
                          <button
                            onClick={() => toggleExpand(row.subKra!.id)}
                            className="mr-1.5 p-0.5 rounded hover:bg-gray-100 text-[#52B788] self-center flex-shrink-0"
                          >
                            {isSubKRAExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                          </button>
                          <div className="w-1 border-l-2 border-t border-b border-[#52B788] rounded-l-sm mr-1.5" />
                          <div className="flex-1 text-[11px] font-bold text-gray-600 line-clamp-2 self-center leading-tight">
                            {row.subKra.title}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Task column */}
                  <div 
                    style={{ left: `${colWidths.goal + colWidths.csf + colWidths.kra + colWidths.subKra}px`, width: `${colWidths.task}px` }} 
                    className="sticky z-10 bg-white border-r border-gray-200/80 px-3 flex items-center justify-between min-w-0"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div 
                        className="w-2 h-2 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: statusColors[row.task.status || "assigned"] }} 
                      />
                      <span 
                        className="text-[11px] font-semibold text-gray-700 truncate cursor-pointer hover:underline"
                        title={row.task.title}
                        onClick={() => handleTaskClick(row.task.id)}
                      >
                        {row.task.title}
                      </span>
                    </div>
                  </div>

                  {/* Right Timeline Bar Column */}
                  <div className="flex-1 relative flex">
                    {/* Background Grid columns */}
                    {timelineColumns.map((col) => (
                      <div
                        key={`bg-${col.key}`}
                        style={{ width: `${colWidth}px` }}
                        className="flex-shrink-0 border-r border-[#B8A790]/5 h-full"
                      />
                    ))}

                    {/* Floating Bar Component */}
                    {width > 0 && (
                      <div
                        onClick={() => handleTaskClick(row.task.id)}
                        className="absolute top-1/2 transform -translate-y-1/2 h-[24px] rounded-md shadow-sm border border-black/10 hover:border-black/35 hover:scale-[1.01] cursor-pointer transition-all flex items-center px-2 min-w-[20px] relative overflow-hidden"
                        style={{ 
                          left: `${left}px`, 
                          width: `${width}px`,
                          backgroundColor: statusColors[row.task.status || "assigned"]
                        }}
                        title={`${row.task.title} (${row.task.startDate} ~ ${row.task.deadline})`}
                      >
                        <span className="text-[9px] font-black text-white uppercase truncate drop-shadow-sm select-none">
                          {row.task.assignee ? row.task.assignee.split(" ")[0] : "Task"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttView;
