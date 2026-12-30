import { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Copy,
  FilePlus2,
  Printer,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NewsAnalysis } from '../types';
import { formatAnalysisAsText, formatDateTime, isSafeHttpUrl } from '../utils';
import { getSignalLevelClass, getVerdictTextClass } from './StatusText';

export function AnalysisResultView({
  analysis,
  onSaveToTracker,
}: {
  analysis: NewsAnalysis;
  onSaveToTracker?: () => void;
}) {
  const { toggleBookmarkAnalysis, toast } = useApp();
  const [expandedReasoning, setExpandedReasoning] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatAnalysisAsText(analysis));
      setCopied(true);
      toast('Analysis dossier copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy automatically. Please select text manually.', 'error');
    }
  };

  const handleShare = async () => {
    const shareText = `${analysis.headline}\nAssessment: ${analysis.verdict}\nBasis: ${analysis.evidenceBasis}\n\nSummary: ${analysis.summary}`;
    try {
      await navigator.clipboard.writeText(shareText);
      toast('Shareable summary copied to clipboard.', 'success');
    } catch {
      toast('Could not copy share summary.', 'error');
    }
  };

  return (
    <article className="space-y-8 animate-enter">
      {/* Top Dossier Header */}
      <div className="border-t-2 border-neutral-950 dark:border-white pt-6 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-mono tabular-nums">{analysis.id}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateTime(analysis.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{analysis.evidenceBasis}</span>
            {analysis.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 dark:text-amber-400 font-medium">
                  Sample Demonstration Data
                </span>
              </>
            )}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-950 dark:text-white leading-tight">
            {analysis.headline}
          </h2>
          {analysis.sourceName && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Submitted source: {analysis.sourceName}
              {analysis.sourceUrl && isSafeHttpUrl(analysis.sourceUrl) && (
                <>
                  {' '}
                  ·{' '}
                  <a
                    href={analysis.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-red-600 dark:hover:text-red-400"
                  >
                    Open link
                  </a>
                </>
              )}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => toggleBookmarkAnalysis(analysis.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${
                analysis.bookmarked ? 'fill-red-600 text-red-600' : ''
              }`}
            />
            {analysis.bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            {copied ? <ClipboardCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            PDF
          </button>
          {onSaveToTracker && (
            <button
              type="button"
              onClick={onSaveToTracker}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 rounded-md hover:opacity-90 transition-opacity"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              Save to Tracker
            </button>
          )}
        </div>
      </div>

      {/* Verdict & Uncertainty Strip */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 py-6 border-y border-neutral-200 dark:border-neutral-800">
        <div className="md:col-span-4 space-y-1">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            AI Evidence Assessment
          </p>
          <p className={`text-lg font-display font-semibold ${getVerdictTextClass(analysis.verdict)}`}>
            {analysis.verdict}
          </p>
        </div>
        <div className="md:col-span-8 space-y-1">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Uncertainty & Scope Disclosure
          </p>
          <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            {analysis.certaintyNote}
          </p>
        </div>
      </div>

      {/* Summary & Source Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
            AI-Generated Summary
          </h3>
          <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 max-w-prose">
            {analysis.summary}
          </p>
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Source Reliability Assessment
          </h3>
          <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {analysis.sourceReliabilityAssessment}
          </p>
        </div>
      </div>

      {/* 10-Dimension Signal Table */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
          10-Point Linguistic & Context Analysis
        </h3>
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden bg-white dark:bg-neutral-900/60">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <th className="py-3 px-4">Analytical Dimension</th>
                  <th className="py-3 px-4 whitespace-nowrap">Indicator Level</th>
                  <th className="py-3 px-4">Observed Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {analysis.signals.map((sig, idx) => (
                  <tr key={idx} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="py-3 px-4 font-medium text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                      {sig.dimension}
                    </td>
                    <td className={`py-3 px-4 text-xs whitespace-nowrap ${getSignalLevelClass(sig.level)}`}>
                      {sig.level}
                    </td>
                    <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300 text-xs leading-relaxed">
                      {sig.observation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Extracted Claims */}
      {analysis.claims.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Extracted Main Claims & Evidence Balance
          </h3>
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
            {analysis.claims.map((claim, idx) => (
              <div key={idx} className="py-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <p className="font-medium text-neutral-950 dark:text-white text-sm">
                    {idx + 1}. {claim.claim}
                  </p>
                  <span className={`text-xs shrink-0 ${getVerdictTextClass(claim.assessment)}`}>
                    {claim.assessment}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-neutral-200 block mb-1">
                      Supporting Evidence
                    </span>
                    {claim.supportingEvidence}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-neutral-200 block mb-1">
                      Contradicting Evidence
                    </span>
                    {claim.contradictingEvidence}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-neutral-200 block mb-1">
                      Missing Context
                    </span>
                    {claim.missingContext}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suspicious Statements, Missing Info, Next Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-neutral-950 dark:text-white">
            Statements Worth Scrutiny
          </h4>
          {analysis.suspiciousStatements.length === 0 ? (
            <p className="text-xs text-neutral-500">No standout phrasing flagged.</p>
          ) : (
            <ul className="space-y-2 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed list-disc pl-4">
              {analysis.suspiciousStatements.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-neutral-950 dark:text-white">
            Missing Information
          </h4>
          {analysis.missingInformation.length === 0 ? (
            <p className="text-xs text-neutral-500">None identified in this excerpt.</p>
          ) : (
            <ul className="space-y-2 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed list-disc pl-4">
              {analysis.missingInformation.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-neutral-950 dark:text-white">
            Suggested Verification Steps
          </h4>
          <ul className="space-y-2 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed list-decimal pl-4">
            {analysis.suggestedVerificationSteps.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Expandable Reasoning Section */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900/60 overflow-hidden">
        <button
          type="button"
          onClick={() => setExpandedReasoning((o) => !o)}
          className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
        >
          <span className="text-sm font-semibold text-neutral-950 dark:text-white">
            How did AI reach this conclusion?
          </span>
          {expandedReasoning ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>
        {expandedReasoning && (
          <div className="px-5 pb-5 pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-3 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <p>{analysis.reasoningExplanation}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Final statement with uncertainty: {analysis.finalAssessmentWithUncertainty}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
