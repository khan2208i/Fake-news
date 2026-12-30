import React, { useState } from 'react';
import { Link2 } from 'lucide-react';
import { AnalysisResultView } from '../components/AnalysisResultView';
import { useApp } from '../context/AppContext';
import type { NewsAnalysis } from '../types';

export function UrlAnalyzerPage() {
  const { addAnalysis, addReport, settings, user, toast } = useApp();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedMeta, setExtractedMeta] = useState<{ title: string; excerpt: string; hostname: string } | null>(null);
  const [result, setResult] = useState<NewsAnalysis | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setExtractedMeta(null);

    if (!url.trim()) {
      setError('Please enter a news article URL starting with https:// or http://.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/analyze-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), language: settings.language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not retrieve or analyze this URL.');
        return;
      }

      setExtractedMeta({
        title: data.extractedTitle,
        excerpt: data.extractedExcerpt,
        hostname: data.hostname,
      });

      const full: NewsAnalysis = {
        id: `URL-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        inputType: 'url',
        headline: data.extractedTitle || data.hostname,
        sourceName: data.hostname,
        sourceUrl: data.url,
        rawText: data.extractedExcerpt || '',
        evidenceBasis: 'Supplied text & URL content',
        submittedBy: user?.name || 'Guest Researcher',
        ...data.analysis,
      };
      setResult(full);
      addAnalysis(full);
      toast('URL analyzed and saved to your dossier archive.', 'success');
    } catch {
      setError('Network error while attempting to analyze the URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          URL Analyzer
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Submit a public news article link. Our server safely retrieves readable text (blocking private networks and redirects) before running Gemini claim and framing analysis.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4"
      >
        <div className="space-y-1.5">
          <label htmlFor="url-input" className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            Article URL
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.org/news-article"
              className="flex-1 px-3.5 py-2.5 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white focus:border-red-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
            >
              <Link2 className="w-4 h-4" />
              {loading ? 'Fetching & Analyzing...' : 'Analyze URL'}
            </button>
          </div>
        </div>

        <p className="text-xs text-neutral-500">
          Note: Paywalled sites or publishers that block automated readers may decline requests. When that happens, paste the article text directly inside the AI News Detector.
        </p>

        {error && (
          <div className="p-3.5 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-md">
            {error}
          </div>
        )}
      </form>

      {loading && (
        <div className="p-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-3">
          <p className="text-sm font-medium text-neutral-900 dark:text-white">
            Validating URL, extracting readable text, and running analysis...
          </p>
          <div className="h-1 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div className="h-full w-1/2 bg-red-600 animate-scan-bar origin-left" />
          </div>
        </div>
      )}

      {extractedMeta && (
        <div className="p-5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/40 space-y-1.5">
          <p className="text-xs text-neutral-500">
            Extracted preview from <span className="font-mono">{extractedMeta.hostname}</span>
          </p>
          <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed line-clamp-3">
            {extractedMeta.excerpt}
          </p>
        </div>
      )}

      {result && !loading && (
        <AnalysisResultView
          analysis={result}
          onSaveToTracker={() =>
            addReport({
              headline: result.headline,
              sourceName: result.sourceName,
              sourceUrl: result.sourceUrl,
              excerpt: result.summary.slice(0, 260),
              category: 'URL Submission',
              workflowStatus: 'New Report',
              factualVerdict: result.verdict,
              evidenceLinks: result.sourceUrl ? [result.sourceUrl] : [],
              analysisId: result.id,
              submittedBy: user?.name || 'Guest Researcher',
            })
          }
        />
      )}
    </div>
  );
}
