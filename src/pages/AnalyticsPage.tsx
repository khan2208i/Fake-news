import {
  Area,
  AreaChart,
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
import { useApp } from '../context/AppContext';

const COLORS = ['#dc2626', '#18181b', '#d97706', '#52525b', '#a1a1aa'];

export function AnalyticsPage() {
  const { analyses, reports, settings, updateSettings } = useApp();

  const activeAnalyses = settings.showDemoDataInAnalytics
    ? analyses
    : analyses.filter((a) => !a.isDemo);
  const activeReports = settings.showDemoDataInAnalytics
    ? reports
    : reports.filter((r) => !r.isDemo);

  const axisColor = settings.theme === 'dark' ? '#a1a1aa' : '#52525b';
  const gridColor = settings.theme === 'dark' ? '#27272a' : '#e5e7eb';

  // Reports per day (last 10 days)
  const timelineData = Array.from({ length: 10 }, (_, i) => {
    const d = new Date(Date.now() - (9 - i) * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    return {
      date: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(d),
      reports: activeReports.filter((r) => r.createdAt.slice(0, 10) === key).length,
      analyses: activeAnalyses.filter((a) => a.createdAt.slice(0, 10) === key).length,
    };
  });

  // Most common High/Moderate Concern signals across actual analyses
  const techniqueMap = new Map<string, number>();
  for (const a of activeAnalyses) {
    for (const s of a.signals) {
      if (s.level === 'High Concern' || s.level === 'Moderate Concern') {
        techniqueMap.set(s.dimension, (techniqueMap.get(s.dimension) || 0) + 1);
      }
    }
  }
  const techniqueData = Array.from(techniqueMap.entries())
    .map(([name, count]) => ({
      name: name.length > 26 ? `${name.slice(0, 26)}…` : name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Source counts
  const sourceMap = new Map<string, number>();
  for (const r of activeReports) {
    sourceMap.set(r.sourceName, (sourceMap.get(r.sourceName) || 0) + 1);
  }
  const sourceData = Array.from(sourceMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Outcome pie
  const outcomeMap = new Map<string, number>();
  for (const r of activeReports) {
    outcomeMap.set(r.factualVerdict, (outcomeMap.get(r.factualVerdict) || 0) + 1);
  }
  const outcomeData = Array.from(outcomeMap.entries()).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
            Analytics & Trends
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Visualizing real stored records.{' '}
            {settings.showDemoDataInAnalytics
              ? 'Currently including clearly marked sample demonstration entries.'
              : 'Showing strictly non-demo user submissions.'}
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={settings.showDemoDataInAnalytics}
            onChange={(e) => updateSettings({ showDemoDataInAnalytics: e.target.checked })}
            className="accent-red-600"
          />
          Include sample demonstration data
        </label>
      </div>

      {/* Activity Over Time */}
      <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
        <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
          Reports & Analysis Activity (Last 10 Days)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: settings.theme === 'dark' ? '#18181b' : '#ffffff',
                  border: `1px solid ${gridColor}`,
                  borderRadius: 6,
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="analyses" name="AI Analyses" stroke="#18181b" fill="#18181b" fillOpacity={0.12} strokeWidth={2} />
              <Area type="monotone" dataKey="reports" name="Reports Filed" stroke="#dc2626" fill="#dc2626" fillOpacity={0.15} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Techniques */}
        <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Most Flagged Linguistic & Context Signals
          </h2>
          {techniqueData.length === 0 ? (
            <p className="text-xs text-neutral-500 py-12 text-center">No flagged signals recorded yet.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={techniqueData} layout="vertical" margin={{ left: 10, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={160} tick={{ fill: axisColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: settings.theme === 'dark' ? '#18181b' : '#ffffff',
                      border: `1px solid ${gridColor}`,
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" name="Occurrences" fill="#dc2626" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Outcomes */}
        <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Verification Outcome Breakdown
          </h2>
          {outcomeData.length === 0 ? (
            <p className="text-xs text-neutral-500 py-12 text-center">No reports recorded yet.</p>
          ) : (
            <div className="h-72 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-full sm:w-1/2 h-52 sm:h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={outcomeData} dataKey="value" nameKey="name" outerRadius={78} innerRadius={44}>
                      {outcomeData.map((entry, idx) => (
                        <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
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
                {outcomeData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300 truncate">
                      <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="truncate">{d.name}</span>
                    </span>
                    <span className="font-mono tabular-nums font-semibold">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Frequently Reported Sources */}
      <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
        <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
          Frequently Reported Sources in Workspace
        </h2>
        {sourceData.length === 0 ? (
          <p className="text-xs text-neutral-500">No source records yet.</p>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {sourceData.map((s) => (
              <div key={s.name} className="py-3 flex items-center justify-between text-sm">
                <span className="text-neutral-800 dark:text-neutral-200">{s.name}</span>
                <span className="font-mono tabular-nums text-xs text-neutral-500">
                  {s.count} report{s.count === 1 ? '' : 's'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
