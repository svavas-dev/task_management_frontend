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
import { formRoutes, routes} from "@/config/routes";
import type {
  FormAnalytics,
  FormData,
  FieldAnalytics,
} from "@/pages/FormBuilder/types/form.types";
import { TableSkeleton } from "@/components/skeleton";
import EmptyState from "@/pages/FormBuilder/components/emptyState";
import {
  ArrowLeft,
  BarChart3,
  Users,
  MessageSquare,
  TrendingUp,
  Eye,
  Settings,
  Edit3,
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
  Filler,
);

/* ──────────────────────────────────────────────
 *  Analytics Page — form response analytics
 * ────────────────────────────────────────────── */

const CHART_COLORS = [
  "rgba(188, 108, 37, 0.8)",  // Terracotta
  "rgba(42, 157, 143, 0.8)",   // Sage
  "rgba(231, 111, 81, 0.8)",    // Clay
  "rgba(233, 196, 106, 0.8)",   // Sand
  "rgba(38, 70, 83, 0.8)",     // Earth
  "rgba(96, 108, 56, 0.8)",    // Olive
  "rgba(255, 140, 66, 0.8)",   // Sunrise
  "rgba(139, 115, 85, 0.8)",   // Warm Brown
];

export default function FormAnalyticsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [analytics, setAnalytics] = useState<FormAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([formApi.getById(id), formApi.getAnalytics(id)])
      .then(([formData, analyticsData]) => {
        setForm(formData);
        setAnalytics(analyticsData);
      })
      .catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8"><TableSkeleton /></div>;
  if (!form || !analytics) return <EmptyState title="Form not found" />;

  return (
    <div className="w-full px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(routes.dashboard)}
            className="p-2 rounded-lg hover:bg-surface-100 text-surface-400"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-surface-900">{form.title}</h1>
            <p className="text-xs text-surface-400">Analytics & Insights</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(formRoutes.edit(form.id))}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit Form
          </button>
          <button
            onClick={() => navigate(formRoutes.responses(form.id))}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200"
          >
            <Eye className="w-3.5 h-3.5" /> Responses
          </button>
          <button
            onClick={() => navigate(formRoutes.settings(form.id))}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200"
          >
            <Settings className="w-3.5 h-3.5" /> Settings
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-surface-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8C42] to-[#E76F51] flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">
                {analytics.totalResponses}
              </p>
              <p className="text-xs text-surface-500">Total Responses</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-surface-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2A9D8F] to-[#606C38]/80 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">
                {form.schema.fields.length}
              </p>
              <p className="text-xs text-surface-500">Total Questions</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-surface-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#993300] to-[#264653] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">
                {analytics.responsesOverTime.length > 0
                  ? analytics.responsesOverTime[
                      analytics.responsesOverTime.length - 1
                    ].count
                  : 0}
              </p>
              <p className="text-xs text-surface-500">Latest Day Responses</p>
            </div>
          </div>
        </div>
      </div>

      {/* Responses Over Time */}
      {analytics.responsesOverTime.length > 0 && (
        <div className="bg-white rounded-xl border border-surface-200 p-6 mb-6">
          <h3 className="text-sm font-semibold text-surface-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#993300]" /> Responses Over
            Time
          </h3>
          <div className="h-64">
            <Line
              data={{
                labels: analytics.responsesOverTime.map((d) => d.date),
                datasets: [
                  {
                    label: "Responses",
                    data: analytics.responsesOverTime.map((d) => d.count),
                    borderColor: "rgba(188, 108, 37, 1)",
                    backgroundColor: "rgba(188, 108, 37, 0.1)",
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: "rgba(188, 108, 37, 1)",
                    pointRadius: 4,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, ticks: { stepSize: 1 } },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* Per-Question Analytics */}
      {analytics.totalResponses === 0 ? (
        <EmptyState
          title="No responses yet"
          description="Share your form to start collecting responses"
        />
      ) : (
        <div className="space-y-6">
          <h3 className="text-sm font-semibold text-surface-800 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#993300]" /> Question Breakdown
          </h3>
          {analytics.fieldAnalytics.map((fa) => (
            <FieldAnalyticsCard
              key={fa.fieldId}
              analytics={fa}
              totalResponses={analytics.totalResponses}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Individual field analytics card ── */
function FieldAnalyticsCard({
  analytics: fa,
  totalResponses,
}: {
  analytics: FieldAnalytics;
  totalResponses: number;
}) {
  const hasDistribution = fa.distribution && fa.distribution.length > 0;
  const isChoice = ["single_select", "multi_select", "dropdown"].includes(
    fa.type,
  );
  const isNumeric = ["number", "rating"].includes(fa.type);
  const isText = ["short_text", "long_text"].includes(fa.type);

  return (
    <div className="bg-white rounded-xl border border-surface-200 p-6 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-semibold text-surface-800">{fa.label}</h4>
          <p className="text-xs text-surface-400 capitalize">
            {fa.type.replace("_", " ")} · {fa.totalAnswered}/{totalResponses}{" "}
            answered
          </p>
        </div>
      </div>

      {/* Choice distribution chart */}
      {isChoice && hasDistribution && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-52">
            <Bar
              data={{
                labels: fa.distribution!.map((d) => d.label),
                datasets: [
                  {
                    data: fa.distribution!.map((d) => d.count),
                    backgroundColor: fa.distribution!.map(
                      (_, i) => CHART_COLORS[i % CHART_COLORS.length],
                    ),
                    borderRadius: 8,
                    barThickness: 32,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, ticks: { stepSize: 1 } },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
          <div className="h-52 flex items-center justify-center">
            <Pie
              data={{
                labels: fa.distribution!.map((d) => d.label),
                datasets: [
                  {
                    data: fa.distribution!.map((d) => d.count),
                    backgroundColor: fa.distribution!.map(
                      (_, i) => CHART_COLORS[i % CHART_COLORS.length],
                    ),
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "right",
                    labels: { boxWidth: 12, padding: 8, font: { size: 11 } },
                  },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* Numeric stats */}
      {isNumeric && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-surface-50 rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-[#993300]">
              {fa.average ?? "-"}
            </p>
            <p className="text-[11px] text-surface-500">Average</p>
          </div>
          <div className="bg-surface-50 rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-surface-800">
              {fa.min ?? "-"}
            </p>
            <p className="text-[11px] text-surface-500">Min</p>
          </div>
          <div className="bg-surface-50 rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-surface-800">
              {fa.max ?? "-"}
            </p>
            <p className="text-[11px] text-surface-500">Max</p>
          </div>
        </div>
      )}

      {/* Text responses */}
      {isText && fa.responses && (
        <div className="max-h-60 overflow-y-auto space-y-2">
          {fa.responses.slice(0, 20).map((r, i) => (
            <div
              key={i}
              className="px-3 py-2 bg-surface-50 rounded-lg text-sm text-surface-700 border border-surface-100"
            >
              {r}
            </div>
          ))}
          {fa.responses.length > 20 && (
            <p className="text-xs text-surface-400 text-center py-2">
              +{fa.responses.length - 20} more responses
            </p>
          )}
        </div>
      )}
    </div>
  );
}
