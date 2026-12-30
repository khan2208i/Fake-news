import { ArrowRight, BookOpen, FileSearch, ImageIcon, SearchCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FEATURE_CLAIM_IMAGE,
  FEATURE_MEDIA_IMAGE,
  FEATURE_SOURCE_IMAGE,
  HERO_IMAGE,
  LEARNING_MODULES,
} from '../data/seedData';
import { TRANSLATIONS } from '../i18n';
import { formatShortDate } from '../utils';
import { getVerdictTextClass } from '../components/StatusText';

export function HomePage() {
  const { navigate, reports, settings, updateSettings } = useApp();
  const t = TRANSLATIONS[settings.language];

  const featuredReports = reports.slice(0, 3);

  return (
    <div className="space-y-24 pb-16">
      {/* Editorial Split Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-12 lg:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wider uppercase text-neutral-500 dark:text-neutral-400">
              Science Exhibition Platform · AI-Assisted Verification
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-neutral-950 dark:text-white">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 max-w-xl leading-relaxed">
              {t.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('detector')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors whitespace-nowrap"
              >
                {t.startAnalysis}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-md transition-colors whitespace-nowrap"
              >
                {t.exploreDashboard}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900 min-h-[300px] lg:min-h-[420px]">
            <img
              src={HERO_IMAGE}
              alt="Investigative journalism desk with broadsheet newspapers and digital verification display"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
              <p className="text-xs font-medium tracking-wide text-neutral-200">
                Evidence-first editorial analysis with transparent uncertainty notes.
              </p>
              <span className="text-[11px] font-mono text-neutral-300 whitespace-nowrap">
                Fig. 01
              </span>
            </div>
          </div>
        </div>

        {/* Full-Width Demo Awareness Strip (Clearly Labeled) */}
        <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-xs font-semibold tracking-wider uppercase text-neutral-500 dark:text-neutral-400">
              Platform Scope & Awareness Snapshot (Sample Demonstration Figures)
            </h2>
            <button
              type="button"
              onClick={() => navigate('analytics')}
              className="text-xs text-red-600 dark:text-red-400 hover:underline whitespace-nowrap"
            >
              View Analytics
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-neutral-950 dark:text-white">
                10
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                Linguistic & context signals examined per submission
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-neutral-950 dark:text-white">
                7
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                Workflow statuses separated from factual verdicts
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-neutral-950 dark:text-white">
                {reports.length}
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                Active investigation records in current workspace
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-neutral-950 dark:text-white">
                {LEARNING_MODULES.length}
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                Media literacy guides plus interactive quiz
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Investigation Capabilities */}
      <section className="max-w-7xl mx-auto px-6 space-y-10">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
            Built to Separate Evidence from Noise
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            TruthTrack AI never declares a story false just because its wording feels urgent.
            Every tool explains its reasoning, cites verifiable links when found, and states its limitations openly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <button
            type="button"
            onClick={() => navigate('detector')}
            className="text-left group space-y-4 border-b border-neutral-200 dark:border-neutral-800 pb-6"
          >
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <img
                src={FEATURE_CLAIM_IMAGE}
                alt="Editorial magnifying glass over broadsheet pages"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <FileSearch className="w-3.5 h-3.5 text-red-600" />
              <span>01 · Claim & Language Analysis</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-neutral-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              AI News Detector
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Submit headlines, full articles, social posts, or text documents to inspect ten evidence and framing signals with an expandable explanation.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('image-analyzer')}
            className="text-left group space-y-4 border-b border-neutral-200 dark:border-neutral-800 pb-6"
          >
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <img
                src={FEATURE_MEDIA_IMAGE}
                alt="Photographic contact sheets inspected under optical loupe"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <ImageIcon className="w-3.5 h-3.5 text-red-600" />
              <span>02 · OCR & Visual Context</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-neutral-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              Image & Media Analyzer
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Extract visible text, compare imagery against accompanying claims, and review clear boundaries of what visual inspection can confirm.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('verification')}
            className="text-left group space-y-4 border-b border-neutral-200 dark:border-neutral-800 pb-6"
          >
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <img
                src={FEATURE_SOURCE_IMAGE}
                alt="Brutalist modern research library archive"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <SearchCheck className="w-3.5 h-3.5 text-red-600" />
              <span>03 · Grounded Research</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-neutral-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              Cross-Source Verification
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Search live web coverage to compare independent reports, inspect genuine citation links, and highlight conflicting statements.
            </p>
          </button>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0d0d0f]">
        <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-3xl font-semibold text-neutral-950 dark:text-white">
              How It Works
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              A transparent four-step workflow designed for students, researchers, and everyday readers.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                num: '01',
                title: 'Submit Content',
                desc: 'Paste a headline, article, social post, document, link, or upload an image.',
              },
              {
                num: '02',
                title: 'Extract Claims',
                desc: 'Gemini identifies core factual claims, emotional framing, and missing context.',
              },
              {
                num: '03',
                title: 'Cross-Check Sources',
                desc: 'Compare reports through live search citations whenever available—never inventing links.',
              },
              {
                num: '04',
                title: 'Track & Learn',
                desc: 'Log suspicious items into the tracker, export CSV/PDF dossiers, and review media literacy guides.',
              },
            ].map((step) => (
              <div key={step.num} className="space-y-3 border-t border-neutral-300 dark:border-neutral-700 pt-5">
                <span className="font-mono text-xs text-red-600 dark:text-red-400 tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-display text-xl font-semibold text-neutral-950 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Investigation Reports */}
      <section className="max-w-7xl mx-auto px-6 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-3xl font-semibold text-neutral-950 dark:text-white">
              Latest Investigation Reports
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Recent dossiers logged in this workspace (sample entries clearly marked).
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('tracker')}
            className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
          >
            Open News Tracker
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
          {featuredReports.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => navigate('tracker')}
              className="w-full py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left hover:bg-neutral-100/70 dark:hover:bg-neutral-900/60 px-2 transition-colors"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  <span className="font-mono tabular-nums">{r.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{r.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDate(r.createdAt)}</span>
                  {r.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-400">Sample Demo</span>
                    </>
                  )}
                </div>
                <p className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                  {r.headline}
                </p>
              </div>
              <div className="text-left md:text-right shrink-0 space-y-0.5">
                <p className={`text-xs font-medium ${getVerdictTextClass(r.factualVerdict)}`}>
                  {r.factualVerdict}
                </p>
                <p className="text-xs text-neutral-500">Workflow: {r.workflowStatus}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Learning Center Callout */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg p-8 sm:p-12 bg-white dark:bg-neutral-900/60 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <BookOpen className="w-4 h-4 text-red-600" />
              <span>Media Literacy Academy</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-neutral-950 dark:text-white">
              Train Your Eye Before You Share
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Explore seven structured guides covering lateral reading, clickbait framing, image context, and statistical distortion—then test your skills in our interactive quiz.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('learn')}
              className="px-5 py-2.5 text-sm font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 rounded-md hover:opacity-90 transition-opacity"
            >
              Read Guides
            </button>
            <button
              type="button"
              onClick={() => navigate('quiz')}
              className="px-5 py-2.5 text-sm font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Take Quiz
            </button>
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="max-w-7xl mx-auto px-6 pt-12 border-t border-neutral-200 dark:border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="space-y-1">
          <p className="font-display text-base font-bold text-neutral-950 dark:text-white">
            TruthTrack AI
          </p>
          <p>Computer Science Science Exhibition Project · Transparent AI-assisted news verification.</p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <button type="button" onClick={() => navigate('dashboard')} className="hover:text-neutral-950 dark:hover:text-white">
            Dashboard
          </button>
          <button type="button" onClick={() => navigate('assistant')} className="hover:text-neutral-950 dark:hover:text-white">
            TruthBot
          </button>
          <button type="button" onClick={() => navigate('about')} className="hover:text-neutral-950 dark:hover:text-white">
            About Us
          </button>
          <button type="button" onClick={() => navigate('contact')} className="hover:text-neutral-950 dark:hover:text-white">
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ language: settings.language === 'en' ? 'ur' : 'en' })}
            className="hover:text-neutral-950 dark:hover:text-white"
          >
            {settings.language === 'en' ? 'اردو' : 'English'}
          </button>
        </div>
      </footer>
    </div>
  );
}
