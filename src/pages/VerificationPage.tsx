import React, { useState } from 'react';
import { ExternalLink, SearchCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VerificationResult } from '../types';
import { formatDateTime, isSafeHttpUrl } from '../utils';

export function VerificationPage() {
  const { settings, toast } = useApp();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 5) {
      setError('Please enter at least 5 characters describing the news event or claim.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim(), language: settings.language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Live news verification failed.');
        return;
      }
      setResult({
        query: data.query,
        summary: data.summary,
        conflictsAndConsensus: '',
        originalPublisherNotes: '',
        sources: Array.isArray(data.sources) ? data.sources : [],
        liveSearchUsed: Boolean(data.liveSearchUsed),
        disclaimer: data.disclaimer,
        checkedAt: data.checkedAt,
      });
      toast('Cross-source research completed.', 'success');
    } catch {
      setError('Network error while performing live verification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          Real-Time News Verification
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Search for related news stories across independent sources using grounded web search. Only genuine citations returned by the search tool are displayed—links are never fabricated.
        </p>
      </div>

      <form
        onSubmit={handleVerify}
        className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter a claim, breaking headline, or event to cross-check across outlets"
            className="flex-1 px-3.5 py-2.5 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white focus:border-red-600"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
          >
            <SearchCheck className="w-4 h-4" />
            {loading ? 'Searching Sources...' : 'Cross-Check Claim'}
          </button>
        </div>

        {error && (
          <div className="p-3.5 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-md">
            {error}
          </div>
        )}
      </form>

      {loading && (
        <div className="p-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-3">
          <p className="text-sm font-medium text-neutral-900 dark:text-white">
            Querying live search coverage and extracting verifiable citations...
          </p>
          <div className="h-1 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-red-600 animate-scan-bar origin-left" />
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-enter">
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-1 border-b border-neutral-200 dark:border-neutral-800 pb-4">
              <p className="text-xs text-neutral-500">
                Checked {formatDateTime(result.checkedAt)} ·{' '}
                {result.liveSearchUsed ? 'Live web citations returned' : 'No web citations returned'}
              </p>
              <h2 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white">
                {result.query}
              </h2>
            </div>

            <div className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-800 dark:text-neutral-200 max-w-prose">
              {result.summary}
            </div>

            <div className="p-4 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900 text-xs text-neutral-600 dark:text-neutral-400">
              {result.disclaimer}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-2">
              Returned Source Citations ({result.sources.length})
            </h3>
            {result.sources.length === 0 ? (
              <p className="text-xs text-neutral-500 leading-relaxed">
                No external links were returned by search grounding for this query. Results above should not be treated as independently verified.
              </p>
            ) : (
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {result.sources.map((src, i) => (
                  <div key={i} className="py-3 space-y-1">
                    {isSafeHttpUrl(src.url) ? (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-neutral-950 dark:text-white hover:text-red-600 dark:hover:text-red-400 inline-flex items-start gap-1.5"
                      >
                        <span className="leading-snug">{src.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      </a>
                    ) : (
                      <p className="text-sm font-medium">{src.title}</p>
                    )}
                    <p className="text-xs font-mono text-neutral-500 truncate">
                      {src.publisher || src.url}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
