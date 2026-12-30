import React, { useState } from 'react';
import { ImageIcon, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ImageAnalysisResult } from '../types';

export function ImageAnalyzerPage() {
  const { settings, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [claimedContext, setClaimedContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImageAnalysisResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(selected.type)) {
      toast('Supported formats: JPEG, PNG, WebP, or GIF.', 'error');
      return;
    }
    if (selected.size > 4_500_000) {
      toast('Please choose an image smaller than 4.5 MB.', 'error');
      return;
    }
    setFile(selected);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(selected);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !previewUrl) {
      setError('Please upload an image first.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const base64 = previewUrl.includes(',') ? previewUrl.split(',')[1] : previewUrl;
      const res = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: file.type,
          claimedContext: claimedContext.trim(),
          language: settings.language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Image analysis failed.');
        return;
      }
      setResult({
        id: `IMG-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        fileName: file.name,
        claimedContext: claimedContext.trim(),
        ...data.result,
      });
      toast('Image inspection completed.', 'success');
    } catch {
      setError('Network error while analyzing the uploaded image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          Image & Media Analyzer
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Inspect visible image content, extract readable text (OCR), and check context against an accompanying claim. This tool does not claim certainty about AI generation or forensic manipulation.
        </p>
      </div>

      <form
        onSubmit={handleAnalyze}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60"
      >
        <div className="lg:col-span-5">
          <label className="block cursor-pointer">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="sr-only"
            />
            <div className="aspect-[4/3] rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 flex flex-col items-center justify-center overflow-hidden hover:border-red-500 transition-colors">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded media preview"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 space-y-2">
                  <Upload className="w-6 h-6 text-neutral-400 mx-auto" />
                  <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Click to upload an image
                  </p>
                  <p className="text-[11px] text-neutral-500">JPEG, PNG, WebP, or GIF (max 4.5 MB)</p>
                </div>
              )}
            </div>
          </label>
          {file && (
            <p className="text-xs text-neutral-500 mt-2 truncate font-mono">
              {file.name} · {(file.size / 1024).toFixed(0)} KB
            </p>
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="img-claim" className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Accompanying News Claim / Caption (Optional)
              </label>
              <textarea
                id="img-claim"
                rows={5}
                value={claimedContext}
                onChange={(e) => setClaimedContext(e.target.value)}
                maxLength={1500}
                placeholder="Example: 'Photo taken this morning showing downtown flooding after overnight rain.'"
                className="w-full px-3.5 py-2.5 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white leading-relaxed focus:border-red-600"
              />
            </div>

            <div className="p-4 rounded-md bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              <span className="font-semibold text-neutral-900 dark:text-neutral-200 block mb-1">
                Visual Verification Boundary
              </span>
              General vision models can describe scenes, transcribe text, and point out context clues—but they cannot definitively detect AI-generated images or subtle digital editing. Always combine inspection with reverse image search and original source checks.
            </div>
          </div>

          <div className="space-y-3">
            {error && (
              <div className="p-3 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-md">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading || !file}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors"
            >
              <ImageIcon className="w-4 h-4" />
              {loading ? 'Inspecting Image...' : 'Inspect Image & OCR'}
            </button>
          </div>
        </div>
      </form>

      {result && (
        <div className="space-y-6 border-t-2 border-neutral-950 dark:border-white pt-6 animate-enter">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                Visible Image Description
              </h2>
              <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {result.visibleDescription}
              </p>
            </div>
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                Extracted Visible Text (OCR)
              </h2>
              <pre className="p-4 rounded-md bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-mono whitespace-pre-wrap text-neutral-800 dark:text-neutral-200">
                {result.extractedTextOcr || 'No legible text detected.'}
              </pre>
            </div>
          </div>

          <div className="space-y-2 py-5 border-y border-neutral-200 dark:border-neutral-800">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Comparison Against Submitted Claim
            </h2>
            <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
              {result.comparisonWithClaim}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-relaxed">
            <div className="space-y-2">
              <h3 className="font-semibold text-neutral-950 dark:text-white">
                Contextual Inconsistencies to Check
              </h3>
              <ul className="list-disc pl-4 space-y-1.5 text-neutral-700 dark:text-neutral-300">
                {result.contextualInconsistencies.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-neutral-950 dark:text-white">
                Limitations of Visual Verification
              </h3>
              <ul className="list-disc pl-4 space-y-1.5 text-neutral-700 dark:text-neutral-300">
                {result.verificationLimitations.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-neutral-950 dark:text-white">
                Recommended Next Checks
              </h3>
              <ul className="list-decimal pl-4 space-y-1.5 text-neutral-700 dark:text-neutral-300">
                {result.recommendedChecks.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
