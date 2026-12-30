import React, { useState } from 'react';
import { FileSearch, Upload } from 'lucide-react';
import { AnalysisResultView } from '../components/AnalysisResultView';
import { useApp } from '../context/AppContext';
import type { NewsAnalysis } from '../types';

type InputMode = 'headline' | 'article' | 'social' | 'document';

export function DetectorPage() {
  const { addAnalysis, addReport, settings, user, toast } = useApp();
  const [mode, setMode] = useState<InputMode>('article');
  const [headline, setHeadline] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NewsAnalysis | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      toast('Please upload a plain text document under 1 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setContent(text.slice(0, 15000));
      if (!headline) setHeadline(file.name.replace(/\.[^.]+$/, ''));
      setMode('document');
      toast(`Loaded ${file.name}.`, 'info');
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!headline.trim() && content.trim().length < 15) {
      setError('Please enter a headline or at least 15 characters of text to analyze.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputType: mode,
          headline: headline.trim(),
          sourceName: sourceName.trim(),
          content: content.trim(),
          language: settings.language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Analysis request failed. Please try again.');
        return;
      }

      const fullAnalysis: NewsAnalysis = {
        id: `AN-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        inputType: mode,
        headline: headline.trim() || content.trim().slice(0, 90),
        sourceName: sourceName.trim() || 'Unspecified',
        rawText: content.trim() || headline.trim(),
        evidenceBasis: data.evidenceBasis || 'Supplied text only',
        submittedBy: user?.name || 'Guest Researcher',
        ...data.analysis,
      };
      setResult(fullAnalysis);
      addAnalysis(fullAnalysis);
      toast('AI analysis completed and saved to your dossier history.', 'success');
    } catch {
      setError('Network error while contacting the TruthTrack AI analysis server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToTracker = () => {
    if (!result) return;
    addReport({
      headline: result.headline,
      sourceName: result.sourceName,
      excerpt: result.summary.slice(0, 260),
      category: 'Submitted Analysis',
      workflowStatus: 'New Report',
      factualVerdict: result.verdict,
      evidenceLinks: [],
      analysisId: result.id,
      submittedBy: user?.name || 'Guest Researcher',
      flagged: result.verdict === 'Contradicted by available evidence',
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          AI News Detector
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Inspect ten linguistic, attribution, and context dimensions using the Gemini API. Assessments highlight evidence gaps and framing signals—not absolute proof of truth or falsity.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-neutral-200/70 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
        {(
          [
            ['article', 'Full Article'],
            ['headline', 'Headline Only'],
            ['social', 'Social Post'],
            ['document', 'Text Document'],
          ] as Array<[InputMode, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === id
                ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleAnalyze}
        className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="det-headline" className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Headline or Claim Title
            </label>
            <input
              id="det-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Paste the exact headline you want examined"
              className="w-full px-3.5 py-2.5 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white focus:border-red-600"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="det-source" className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Publisher / Platform (Optional)
            </label>
            <input
              id="det-source"
              type="text"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="e.g. Daily Press, WhatsApp Forward, Blog"
              className="w-full px-3.5 py-2.5 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white focus:border-red-600"
            />
          </div>
        </div>

        {mode === 'document' && (
          <div className="flex flex-wrap items-center gap-3 p-4 rounded-md border border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950">
            <Upload className="w-4 h-4 text-neutral-500" />
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
              Upload a `.txt`, `.md`, or `.csv` file (max 1 MB)
              <input
                type="file"
                accept=".txt,.md,.csv,text/plain"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="det-content" className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              {mode === 'headline' ? 'Optional Context Notes' : 'Article Body / Post Text'}
            </label>
            <span className="text-[11px] font-mono tabular-nums text-neutral-500">
              {content.length} / 16000
            </span>
          </div>
          <textarea
            id="det-content"
            rows={mode === 'headline' ? 3 : 8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={16000}
            placeholder={
              mode === 'social'
                ? 'Paste the social media post caption or forwarded message...'
                : 'Paste the full text of the news article or statement here...'
            }
            className="w-full px-3.5 py-3 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white leading-relaxed focus:border-red-600"
          />
        </div>

        {error && (
          <div className="p-3.5 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-md">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs text-neutral-500">
            Analysis runs strictly on supplied text via the server-side Gemini API.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors"
          >
            <FileSearch className="w-4 h-4" />
            {loading ? 'Analyzing Claims...' : 'Run AI Analysis'}
          </button>
        </div>
      </form>

      {loading && (
        <div className="p-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-3">
          <p className="text-sm font-medium text-neutral-900 dark:text-white">
            Evaluating 10 evidence and framing dimensions...
          </p>
          <div className="h-1 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-red-600 animate-scan-bar origin-left" />
          </div>
        </div>
      )}

      {result && !loading && (
        <AnalysisResultView analysis={result} onSaveToTracker={handleSaveToTracker} />
      )}
    </div>
  );
}
