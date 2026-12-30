import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, FileSearch, ImageIcon, SearchCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatShortDate } from '../utils';
import { getVerdictTextClass } from '../components/StatusText';

const CHART_COLORS = ['#18181b', '#dc2626', '#d97706', '#71717a', '#a1a1aa'];

export function DashboardPage() {
  const { analyses, reports, navigate, setSelectedAnalysisId, settings } = useApp();
  const hasDemo = analyses.some((a) => a.isDemo) || reports.some((r) => r.isDemo);

  const verifiedCount = reports.filter(
    (r) => r.factualVerdict === 'Supported by available evidence'
  ).length;
  const contradictedCount = reports.filter(
    (r) => r.factualVerdict === 'Contradicted by available evidence'
  ).length;
  const unverifiedCount = reports.filter(
    (r) =>
      r.factualVerdict === 'Insufficient evidence' ||
      r.factualVerdict === 'Mixed or partially supported'
  ).length;
  const humanReviewCount = reports.filter(
    (r) => r.factualVerdict === 'Needs human verification' || r.flagged
  ).length;

  const outcomeCounts = [
    {
      name: 'Supported',
      value: analyses.filter((a) => a.verdict === 'Supported by available evidence').length,
    },
    {
      name: 'Contradicted',
      value: analyses.filter((a) => a.verdict === 'Contradicted by available evidence').length,
    },
    {
      name: 'Mixed',
      value: analyses.filter((a) => a.verdict === 'Mixed or partially supported').length,
    },
    {
      name: 'Insufficient',
      value: analyses.filter((a) => a.verdict === 'Insufficient evidence').length,
    },
    {
      name: 'Needs Review',
      value: analyses.filter((a) => a.verdict === 'Needs human verification').length,
    },
  ].filter((d) => d.value > 0);

  // Daily activity over last 7 days computed from real stored records
  const dailyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d);
    return {
      day: label,
      analyses: analyses.filter((a) => a.createdAt.slice(0, 10) === key).length,
      reports: reports.filter((r) => r.createdAt.slice(0, 10) === key).length,
    };
  });

  const suspiciousReports = reports
    .filter(
      (r) =>
        r.flagged ||
        r.factualVerdict === 'Contradicted by available evidence' ||
        r.factualVerdict === 'Insufficient evidence'
    )
    .slice(0, 5);

  const axisColor = settings.theme === 'dark' ? '#a1a1aa' : '#52525b';
  const gridColor = settings.theme === 'dark' ? '#27272a' : '#e5e7eb';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
            Verification Dashboard
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            All metrics below are computed directly from stored records in this workspace.
            {hasDemo && ' Includes clearly marked sample demonstration entries.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('detector')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <FileSearch className="w-3.5 h-3.5" />
            Analyze News
          </button>
          <button
            type="button"
            onClick={() => navigate('image-analyzer')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Image
          </button>
          <button
            type="button"
            onClick={() => navigate('verification')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <SearchCheck className="w-3.5 h-3.5" />
            Verify
          </button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Articles Analyzed', value: analyses.length },
          { label: 'Supported Claims', value: verifiedCount },
          { label: 'Contradicted by Evidence', value: contradictedCount, highlight: true },
          { label: 'Unverified / Mixed', value: unverifiedCount },
          { label: 'Needs Human Review', value: humanReviewCount },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60"
          >
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{kpi.label}</p>
            <p
              className={`font-display text-3xl font-bold tabular-nums mt-2 ${
                kpi.highlight
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-neutral-950 dark:text-white'
              }`}
            >
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              7-Day Analysis & Reporting Activity
            </h2>
            <span className="text-xs text-neutral-500">Live workspace count</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: settings.theme === 'dark' ? '#18181b' : '#ffffff',
                    border: `1px solid ${gridColor}`,
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="analyses" name="AI Analyses" fill={settings.theme === 'dark' ? '#f4f4f5' : '#18181b'} radius={[3, 3, 0, 0]} />
                <Bar dataKey="reports" name="Tracker Reports" fill="#dc2626" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            AI Assessment Distribution
          </h2>
          {outcomeCounts.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-xs text-neutral-500 gap-3">
              <p>No analyses recorded yet.</p>
              <button
                type="button"
                onClick={() => navigate('detector')}
                className="text-red-600 dark:text-red-400 underline"
              >
                Run your first analysis
              </button>
            </div>
          ) : (
            <div className="h-64 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-full sm:w-1/2 h-48 sm:h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={outcomeCounts}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={42}
                      outerRadius={72}
                      paddingAngle={2}
                    >
                      {outcomeCounts.map((entry, idx) => (
                        <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: settings.theme === 'dark' ? '#18181b' : '#ffffff',
                        border: `1px solid ${gridColor}`,
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:w-1/2 space-y-2 text-xs">
                {outcomeCounts.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-mono tabular-nums font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Detection History & Suspicious Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Recent Detection History
            </h2>
            <button
              type="button"
              onClick={() => navigate('reports')}
              className="text-xs text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
            >
              All dossiers
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {analyses.length === 0 ? (
            <p className="text-xs text-neutral-500 py-8 text-center">
              No analyses stored yet. Use the AI News Detector to analyze a story.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {analyses.slice(0, 5).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setSelectedAnalysisId(a.id);
                    navigate('reports');
                  }}
                  className="w-full py-3.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40 px-1 transition-colors space-y-1"
                >
                  <p className="text-sm font-medium text-neutral-950 dark:text-white line-clamp-1">
                    {a.headline}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                    <span className={getVerdictTextClass(a.verdict)}>{a.verdict}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(a.createdAt)}</span>
                    {a.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 dark:text-amber-400">Sample Demo</span>
                      </>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Recent Suspicious Reports
            </h2>
            <button
              type="button"
              onClick={() => navigate('tracker')}
              className="text-xs text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
            >
              Tracker
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {suspiciousReports.length === 0 ? (
            <p className="text-xs text-neutral-500 py-8 text-center">
              No flagged or suspicious reports currently queued.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {suspiciousReports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => navigate('tracker')}
                  className="w-full py-3.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40 px-1 transition-colors space-y-1"
                >
                  <p className="text-sm font-medium text-neutral-950 dark:text-white line-clamp-1">
                    {r.headline}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                    <span className="font-mono tabular-nums">{r.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{r.workflowStatus}</span>
                    <span aria-hidden="true">·</span>
                    <span className={getVerdictTextClass(r.factualVerdict)}>
                      {r.factualVerdict}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
