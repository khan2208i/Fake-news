import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LEARNING_MODULES } from '../data/seedData';

export function LearnPage() {
  const { navigate } = useApp();
  const [openId, setOpenId] = useState<string>(LEARNING_MODULES[0].id);

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
            Learning Center
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Essential media-literacy guides explaining how misinformation spreads and how journalists verify claims systematically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('quiz')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 shrink-0"
        >
          Take Interactive Quiz
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
        {LEARNING_MODULES.map((mod) => {
          const isOpen = openId === mod.id;
          return (
            <div key={mod.id} className="py-2">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? '' : mod.id)}
                className="w-full py-4 flex items-start justify-between gap-4 text-left hover:opacity-90 transition-opacity"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <span className="font-mono text-red-600 dark:text-red-400">{mod.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.duration}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">{mod.summary}</p>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-neutral-500 shrink-0 mt-1" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-neutral-500 shrink-0 mt-1" />
                )}
              </button>

              {isOpen && (
                <div className="pb-6 pt-2 space-y-5 animate-enter">
                  <ul className="space-y-2 text-sm text-neutral-800 dark:text-neutral-200 list-disc pl-5 leading-relaxed">
                    {mod.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 rounded-md border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 text-xs space-y-1">
                      <p className="font-semibold text-red-700 dark:text-red-400">
                        Common Pitfall — {mod.example.label}
                      </p>
                      <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {mod.example.bad}
                      </p>
                    </div>
                    <div className="p-4 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900 text-xs space-y-1">
                      <p className="font-semibold text-neutral-950 dark:text-white">
                        Verification Habit
                      </p>
                      <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {mod.example.good}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
