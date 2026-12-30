import type { InvestigationReport, NewsAnalysis } from './types';

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function generateReportId(existingCount: number): string {
  const num = String(existingCount + 101).padStart(3, '0');
  return `TT-2026-${num}`;
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function exportReportsToCsv(reports: InvestigationReport[]): void {
  const headers = [
    'Report ID',
    'Created',
    'Headline',
    'Source',
    'Category',
    'Workflow Status',
    'Factual Verdict',
    'Evidence Links',
    'Sample Demo Data',
  ];
  const rows = reports.map((r) => [
    r.id,
    r.createdAt,
    r.headline,
    r.sourceName,
    r.category,
    r.workflowStatus,
    r.factualVerdict,
    r.evidenceLinks.join(' | '),
    r.isDemo ? 'Yes' : 'No',
  ]);
  const csv = [headers, ...rows]
    .map((line) => line.map((cell) => escapeCsvCell(String(cell))).join(','))
    .join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `truthtrack-reports-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatAnalysisAsText(analysis: NewsAnalysis): string {
  return [
    `TruthTrack AI — Analysis Dossier`,
    `ID: ${analysis.id}`,
    `Date: ${formatDateTime(analysis.createdAt)}`,
    `Headline: ${analysis.headline}`,
    `Source: ${analysis.sourceName || 'Not specified'}`,
    `Evidence Basis: ${analysis.evidenceBasis}`,
    `Assessment: ${analysis.verdict}`,
    analysis.isDemo ? 'Notice: Sample Demonstration Data' : '',
    '',
    `Summary:\n${analysis.summary}`,
    '',
    `Why This Carries Uncertainty:\n${analysis.certaintyNote}`,
    '',
    `Extracted Claims:`,
    ...analysis.claims.map((c, i) => `${i + 1}. ${c.claim} [${c.assessment}]`),
    '',
    `How AI Reached This Conclusion:\n${analysis.reasoningExplanation}`,
    '',
    `Suggested Verification Steps:`,
    ...analysis.suggestedVerificationSteps.map((s, i) => `${i + 1}. ${s}`),
  ]
    .filter(Boolean)
    .join('\n');
}
