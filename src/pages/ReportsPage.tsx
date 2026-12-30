import { useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Search } from 'lucide-react';
import { AnalysisResultView } from '../components/AnalysisResultView';
import { getVerdictTextClass } from '../components/StatusText';
import { useApp } from '../context/AppContext';
import { formatShortDate } from '../utils';

export function ReportsPage() {
  const {
    analyses,
    selectedAnalysisId,
    setSelectedAnalysisId,
    recentlyViewedIds,
    markViewedAnalysis,
    addReport,
    user,
    navigate,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'bookmarked' | 'recent'>('all');

  const selected = useMemo(
    () => analyses.find((a) => a.id === selectedAnalysisId) || null,
    [analyses, selectedAnalysisId]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return analyses
      .filter((a) => {
        if (filterMode === 'bookmarked') return Boolean(a.bookmarked);
        if (filterMode === 'recent') return recentlyViewedIds.includes(a.id);
        return true;
      })
      .filter((a) =>
        q
          ? a.headline.toLowerCase().includes(q) ||
            a.sourceName.toLowerCase().includes(q) ||
            a.verdict.toLowerCase().includes(q)
          : true
      );
  }, [analyses, search, filterMode, recentlyViewedIds]);

  if (selected) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedAnalysisId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white no-print"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Investigation Reports
        </button>
        <AnalysisResultView
          analysis={selected}
          onSaveToTracker={() =>
            addReport({
              headline: selected.headline,
              sourceName: selected.sourceName,
              sourceUrl: selected.sourceUrl,
              excerpt: selected.summary.slice(0, 260),
              category: 'Saved Dossier',
              workflowStatus: 'New Report',
              factualVerdict: selected.verdict,
              evidenceLinks: selected.sourceUrl ? [selected.sourceUrl] : [],
              analysisId: selected.id,
              submittedBy: user?.name || 'Guest Researcher',
              isDemo: selected.isDemo,
            })
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          Investigation Reports
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Archive of completed AI analysis dossiers. Open any dossier to inspect its 10-point breakdown, reasoning, or print a PDF copy.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dossiers..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
          />
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-neutral-200/70 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          {(
            [
              ['all', 'All Dossiers'],
              ['bookmarked', 'Bookmarked'],
              ['recent', 'Recently Viewed'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterMode(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterMode === id
                  ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="py-16 text-center space-y-3 border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900/60">
          <p className="text-sm text-neutral-500">No investigation dossiers match your current filter.</p>
          <button
            type="button"
            onClick={() => navigate('detector')}
            className="px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-md"
          >
            Analyze a News Article
          </button>
        </div>
      ) : (
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
          {visible.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setSelectedAnalysisId(a.id);
                markViewedAnalysis(a.id);
              }}
              className="w-full py-5 px-2 text-left flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-neutral-100/70 dark:hover:bg-neutral-900/60 transition-colors"
            >
              <div className="space-y-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  <span className="font-mono tabular-nums">{a.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDate(a.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{a.sourceName}</span>
                  {a.bookmarked && <Bookmark className="w-3 h-3 fill-red-600 text-red-600" />}
                  {a.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-400">Sample Demo</span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-xl font-semibold text-neutral-950 dark:text-white">
                  {a.headline}
                </h2>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">
                  {a.summary}
                </p>
              </div>
              <div className="shrink-0 text-left md:text-right space-y-1">
                <p className={`text-xs font-medium ${getVerdictTextClass(a.verdict)}`}>
                  {a.verdict}
                </p>
                <p className="text-[11px] text-neutral-500">{a.evidenceBasis}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
