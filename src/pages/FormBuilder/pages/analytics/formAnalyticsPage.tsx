// @/pages/FormBuilder/pages/analytics/formAnalyticsPage.tsx

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";
import { formApi } from "@/services/formBuilder.service";
import { formRoutes, routes } from "@/config/routes";
import type {
  FormAnalytics,
  FormData,
} from "@/pages/FormBuilder/types/form.types";
import { TableSkeleton } from "@/components/skeleton";
import EmptyState from "@/pages/FormBuilder/components/emptyState";
import {
  ArrowLeft,
  BarChart3,
  Users,
  MessageSquare,
  TrendingUp,
  Clock,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const CHART_COLORS = [
  "rgba(31, 78, 56, 0.85)",   // Dark Emerald
  "rgba(217, 119, 6, 0.85)",   // Amber
  "rgba(99, 102, 241, 0.85)",  // Indigo
  "rgba(236, 72, 153, 0.85)",  // Pink
  "rgba(14, 165, 233, 0.85)",  // Sky
  "rgba(168, 85, 247, 0.85)",  // Purple
  "rgba(34, 197, 94, 0.85)",   // Green
  "rgba(245, 158, 11, 0.85)",  // Gold
];

export default function FormAnalyticsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [analytics, setAnalytics] = useState<FormAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    loadAnalytics();
  }, [id]);

  const loadAnalytics = () => {
    if (!id) return;
    setLoading(true);
    Promise.all([formApi.getById(id), formApi.getAnalytics(id)])
      .then(([formData, analyticsData]) => {
        setForm(formData);
        setAnalytics(analyticsData);
      })
      .catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  };

  if (loading)
    return (
      <div className="fixed inset-0 z-50 bg-[#FAF8F5] p-8 flex items-center justify-center">
        <TableSkeleton rows={8} />
      </div>
    );

  if (!form || !analytics)
    return (
      <div className="fixed inset-0 z-50 bg-[#FAF8F5] p-8 flex items-center justify-center">
        <EmptyState title="Form not found" />
      </div>
    );

  return (
    <div className="fixed inset-0 z-50 flex flex-col w-screen h-screen bg-[#FAF8F5] text-stone-800 font-sans overflow-hidden select-none animate-fade-in">
      {/* ══════════════════════════════════════════════════════════════
         1. UNIFIED STUDIO TOP NAVBAR (Full screen, No Platform Header)
         ══════════════════════════════════════════════════════════════ */}
      <header className="h-14 bg-white border-b border-stone-200 px-6 flex items-center justify-between shrink-0 z-30 shadow-2xs">
        {/* Left: Back button & Form Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate(routes.formBuilder)}
            className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
            title="Back to Forms Workspace"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm font-extrabold text-stone-900 truncate">
              {form.title}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 whitespace-nowrap">
              Analytics & Insights
            </span>
          </div>
        </div>

        {/* Center: 4 Studio Navigation Tabs */}
        <div className="flex items-center gap-1 bg-stone-100/80 p-1 rounded-2xl border border-stone-200/70">
          <button
            onClick={() => navigate(formRoutes.edit(form.id))}
            className="px-4 py-1.5 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 tracking-wider uppercase transition-all cursor-pointer"
          >
            Questions
          </button>
          <button
            onClick={() => navigate(formRoutes.responses(form.id))}
            className="px-4 py-1.5 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 tracking-wider uppercase transition-all cursor-pointer"
          >
            Responses
          </button>
          <button
            onClick={() => navigate(formRoutes.settings(form.id))}
            className="px-4 py-1.5 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 tracking-wider uppercase transition-all cursor-pointer"
          >
            Settings
          </button>
          <button className="px-4 py-1.5 rounded-xl text-xs font-extrabold bg-[#1F4E38] text-white shadow-xs tracking-wider uppercase transition-all">
            Analytics
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={loadAnalytics}
            className="px-3.5 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════
         2. ANALYTICS WORKSPACE BODY
         ══════════════════════════════════════════════════════════════ */}
      <div className="flex-1 overflow-y-auto p-6 relative">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-stone-900">
                  {analytics.totalResponses}
                </p>
                <p className="text-xs font-bold text-stone-400 mt-0.5">Total Responses</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-stone-900">
                  {form.schema.fields.length}
                </p>
                <p className="text-xs font-bold text-stone-400 mt-0.5">Questions Count</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-stone-900">
                  {analytics.completionRate || 100}%
                </p>
                <p className="text-xs font-bold text-stone-400 mt-0.5">Completion Rate</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-stone-900">
                  {analytics.averageTimeSeconds ? `${analytics.averageTimeSeconds}s` : "N/A"}
                </p>
                <p className="text-xs font-bold text-stone-400 mt-0.5">Avg. Fill Time</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Response Volume Trend Chart */}
          {analytics.responsesOverTime && analytics.responsesOverTime.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#1F4E38]" />
                <span>Responses Volume Over Time</span>
              </h2>
              <div className="h-56 w-full">
                <Line
                  data={{
                    labels: analytics.responsesOverTime.map((d) => d.date),
                    datasets: [
                      {
                        label: "Responses",
                        data: analytics.responsesOverTime.map((d) => d.count),
                        borderColor: "#1F4E38",
                        backgroundColor: "rgba(31, 78, 56, 0.08)",
                        fill: true,
                        tension: 0.3,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, ticks: { precision: 0 } },
                    },
                  }}
                />
              </div>
            </div>
          )}

          {/* Field Analytics Breakdown Grid */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#1F4E38]" />
              <span>Per-Question Visual Breakdown</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {analytics.fieldAnalytics?.map((field) => {
                const isChartable =
                  ["single_select", "multi_select", "dropdown", "rating"].includes(
                    field.type
                  ) && field.distribution;

                return (
                  <div
                    key={field.fieldId}
                    className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-stone-100 pb-2 mb-3">
                        <h3 className="text-xs font-bold text-stone-900 truncate max-w-[200px]">
                          {field.label}
                        </h3>
                        <span className="text-[10px] font-bold text-stone-400">
                          {field.totalAnswers} answers
                        </span>
                      </div>

                      {isChartable && field.distribution ? (
                        <div className="h-44 w-full flex items-center justify-center">
                          {field.type === "rating" ? (
                            <Bar
                              data={{
                                labels: field.distribution.map((d) => d.label),
                                datasets: [
                                  {
                                    data: field.distribution.map((d) => d.count),
                                    backgroundColor: CHART_COLORS,
                                    borderRadius: 6,
                                  },
                                ],
                              }}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } },
                              }}
                            />
                          ) : (
                            <Pie
                              data={{
                                labels: field.distribution.map((d) => d.label),
                                datasets: [
                                  {
                                    data: field.distribution.map((d) => d.count),
                                    backgroundColor: CHART_COLORS,
                                  },
                                ],
                              }}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                  legend: {
                                    position: "right",
                                    labels: { boxWidth: 10, font: { size: 10 } },
                                  },
                                },
                              }}
                            />
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {field.responses && field.responses.length > 0 ? (
                            field.responses.slice(0, 5).map((r, i) => (
                              <div
                                key={i}
                                className="p-2 rounded-lg bg-stone-50 text-xs text-stone-800 font-medium truncate"
                              >
                                "{r}"
                              </div>
                            ))
                          ) : (
                            <p className="text-xs italic text-stone-400">No responses recorded</p>
                          )}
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
    </div>
  );
}
