import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  ExternalLink,
  Flag,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { FactualVerdict, InvestigationReport, WorkflowStatus } from '../types';
import { exportReportsToCsv, formatDateTime, isSafeHttpUrl } from '../utils';
import { getVerdictTextClass, getWorkflowTextClass } from '../components/StatusText';

const WORKFLOW_STATUSES: WorkflowStatus[] = [
  'New Report',
  'Under Investigation',
  'Evidence Found',
  'Verified',
  'Contradicted',
  'Inconclusive',
  'Closed',
];

const VERDICTS: FactualVerdict[] = [
  'Supported by available evidence',
  'Contradicted by available evidence',
  'Mixed or partially supported',
  'Insufficient evidence',
  'Needs human verification',
];

export function TrackerPage() {
  const {
    reports,
    addReport,
    updateReportStatus,
    toggleBookmarkReport,
    toggleFlagReport,
    addReportComment,
    addReportEvidenceLink,
    user,
    toast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [showNewForm, setShowNewForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // New Report Form State
  const [headline, setHeadline] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [category, setCategory] = useState('General News');
  const [excerpt, setExcerpt] = useState('');
  const [verdict, setVerdict] = useState<FactualVerdict>('Needs human verification');

  // Detail Drawer Inputs
  const [commentInput, setCommentInput] = useState('');
  const [evidenceInput, setEvidenceInput] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports
      .filter((r) => (statusFilter === 'ALL' ? true : r.workflowStatus === statusFilter))
      .filter((r) =>
        q
          ? r.headline.toLowerCase().includes(q) ||
            r.id.toLowerCase().includes(q) ||
            r.sourceName.toLowerCase().includes(q) ||
            r.category.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) =>
        sortOrder === 'newest'
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [reports, search, statusFilter, sortOrder]);

  const selected: InvestigationReport | null = useMemo(
    () => reports.find((r) => r.id === selectedId) || null,
    [reports, selectedId]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) {
      toast('Please enter a report headline.', 'error');
      return;
    }
    const created = addReport({
      headline: headline.trim(),
      sourceName: sourceName.trim() || 'Unspecified',
      sourceUrl: isSafeHttpUrl(sourceUrl.trim()) ? sourceUrl.trim() : undefined,
      excerpt: excerpt.trim() || 'Submitted directly via the News Tracker.',
      category,
      workflowStatus: 'New Report',
      factualVerdict: verdict,
      evidenceLinks: isSafeHttpUrl(sourceUrl.trim()) ? [sourceUrl.trim()] : [],
      submittedBy: user?.name || 'Guest Researcher',
    });
    setHeadline('');
    setSourceName('');
    setSourceUrl('');
    setExcerpt('');
    setShowNewForm(false);
    setSelectedId(created.id);
  };

  const handleAddEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!isSafeHttpUrl(evidenceInput.trim())) {
      toast('Please enter a valid https:// or http:// evidence URL.', 'error');
      return;
    }
    addReportEvidenceLink(selected.id, evidenceInput.trim());
    setEvidenceInput('');
    toast('Evidence link attached.', 'success');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !commentInput.trim()) return;
    addReportComment(selected.id, commentInput.trim());
    setCommentInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
            News Tracker
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Track suspicious news reports from intake to resolution. Investigation workflow statuses are kept separate from factual verdicts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              exportReportsToCsv(filtered);
              toast(`Exported ${filtered.length} report(s) to CSV.`, 'success');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Submit Report
          </button>
        </div>
      </div>

      {/* Inline New Report Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4 animate-enter"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Submit Suspicious News Report
            </h2>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Headline or claim summary *"
              required
              className="px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
            <input
              type="text"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="Publisher or social account"
              className="px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Source link (optional https://...)"
              className="px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            >
              <option>General News</option>
              <option>Policy & Regulation</option>
              <option>Health & Science</option>
              <option>Civic & Infrastructure</option>
              <option>Media & Imagery</option>
              <option>Science & Climate</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Describe why this report warrants investigation..."
            className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <select
              value={verdict}
              onChange={(e) => setVerdict(e.target.value as FactualVerdict)}
              className="px-3.5 py-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            >
              {VERDICTS.map((v) => (
                <option key={v} value={v}>
                  Initial verdict: {v}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 rounded-md"
            >
              Save Report
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, headline, source, or category..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
          >
            <option value="ALL">All Workflow Statuses</option>
            {WORKFLOW_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            className="px-3 py-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>
        </div>
      </div>

      {/* Main Table + Side Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`${selected ? 'lg:col-span-7' : 'lg:col-span-12'} border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900/60 overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Headline</th>
                  <th className="py-3 px-4 whitespace-nowrap">Workflow</th>
                  <th className="py-3 px-4 whitespace-nowrap">Factual Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-xs text-neutral-500">
                      No matching reports found. Try adjusting filters or submit a new report.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedId(r.id)}
                      className={`cursor-pointer transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/40 ${
                        selectedId === r.id ? 'bg-neutral-100 dark:bg-neutral-800/70' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums whitespace-nowrap text-neutral-500">
                        {r.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-neutral-950 dark:text-white line-clamp-1">
                          {r.headline}
                        </p>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          {r.sourceName} · {r.category}
                          {r.isDemo ? ' · Sample Demo' : ''}
                          {r.flagged ? ' · Flagged' : ''}
                        </p>
                      </td>
                      <td className={`py-3.5 px-4 text-xs whitespace-nowrap ${getWorkflowTextClass(r.workflowStatus)}`}>
                        {r.workflowStatus}
                      </td>
                      <td className={`py-3.5 px-4 text-xs whitespace-nowrap ${getVerdictTextClass(r.factualVerdict)}`}>
                        {r.factualVerdict}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Report Detail Drawer */}
        {selected && (
          <aside className="lg:col-span-5 p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-5 h-fit animate-enter">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-neutral-500 tabular-nums">
                  {selected.id} · {formatDateTime(selected.createdAt)}
                </p>
                <h2 className="font-display text-xl font-semibold text-neutral-950 dark:text-white mt-1">
                  {selected.headline}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="p-1 text-neutral-500 hover:text-neutral-950 dark:hover:text-white"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
              {selected.excerpt}
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleBookmarkReport(selected.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <Bookmark className={`w-3.5 h-3.5 ${selected.bookmarked ? 'fill-red-600 text-red-600' : ''}`} />
                {selected.bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button
                type="button"
                onClick={() => toggleFlagReport(selected.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <Flag className={`w-3.5 h-3.5 ${selected.flagged ? 'text-red-600 fill-red-600' : ''}`} />
                {selected.flagged ? 'Flagged' : 'Flag for review'}
              </button>
            </div>

            <div className="space-y-2 border-y border-neutral-200 dark:border-neutral-800 py-4">
              <label className="text-xs font-medium text-neutral-500 block">
                Update Workflow Status (separate from factual verdict)
              </label>
              <select
                value={selected.workflowStatus}
                onChange={(e) => updateReportStatus(selected.id, e.target.value as WorkflowStatus)}
                className="w-full px-3 py-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              >
                {WORKFLOW_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <p className={`text-xs pt-1 ${getVerdictTextClass(selected.factualVerdict)}`}>
                Current factual verdict: {selected.factualVerdict}
              </p>
            </div>

            {/* Evidence Links */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-neutral-950 dark:text-white">
                Evidence Links ({selected.evidenceLinks.length})
              </h3>
              {selected.evidenceLinks.length > 0 && (
                <ul className="space-y-1 text-xs">
                  {selected.evidenceLinks.map((link, idx) => (
                    <li key={idx}>
                      {isSafeHttpUrl(link) && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 break-all"
                        >
                          {link}
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={handleAddEvidence} className="flex gap-2">
                <input
                  type="url"
                  value={evidenceInput}
                  onChange={(e) => setEvidenceInput(e.target.value)}
                  placeholder="https://primary-source.org"
                  className="flex-1 px-3 py-1.5 text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 rounded-md"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Reviewer Comments */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-neutral-950 dark:text-white">
                Reviewer Notes ({selected.comments.length})
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {selected.comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-md bg-neutral-100 dark:bg-neutral-950 text-xs space-y-0.5"
                  >
                    <p className="font-semibold text-neutral-900 dark:text-neutral-200">
                      {c.author} · <span className="font-normal text-neutral-500">{formatDateTime(c.createdAt)}</span>
                    </p>
                    <p className="text-neutral-700 dark:text-neutral-300">{c.text}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add an investigation comment..."
                  className="flex-1 px-3 py-1.5 text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded-md"
                >
                  Post
                </button>
              </form>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
