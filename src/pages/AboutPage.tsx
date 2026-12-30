export function AboutPage() {
  return (
    <div className="space-y-10 max-w-3xl">
      <div className="space-y-3">
        <p className="text-xs font-medium tracking-wider uppercase text-neutral-500">
          Computer Science Science Exhibition Project
        </p>
        <h1 className="font-display text-4xl font-bold text-neutral-950 dark:text-white leading-tight">
          About TruthTrack AI
        </h1>
        <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
          TruthTrack AI explores how modern language models, grounded web search, structured investigation workflows, and media-literacy education can work together to help readers evaluate news claims more carefully.
        </p>
      </div>

      <div className="space-y-6 border-t border-neutral-200 dark:border-neutral-800 pt-8 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        <section className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white">
            Core Design Principles
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Language Is Not Proof:</strong> Urgent phrasing or weak writing never proves a claim is false. We evaluate framing signals separately from factual evidence.
            </li>
            <li>
              <strong>Zero Fabricated Sources:</strong> Verification citations are shown only when genuinely returned by live search tools. If none are found, the interface states that clearly.
            </li>
            <li>
              <strong>Workflow vs. Verdict:</strong> Tracking steps (such as “Under Investigation” or “Closed”) are kept strictly distinct from evidentiary conclusions.
            </li>
            <li>
              <strong>Honest Uncertainty:</strong> Visual inspection tools never claim certainty about AI-generated or edited imagery without validated forensic detectors.
            </li>
          </ul>
        </section>

        <section className="space-y-2 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          <h2 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white">
            Technical Architecture
          </h2>
          <p>
            Built with React, TypeScript, Tailwind CSS, Recharts, and an Express backend powered by the official Gemini API (`@google/genai` Interactions API). Server routes enforce rate limiting, input sanitization, safe URL fetching against private network targets, and salted `scrypt` authentication for user and administrator accounts.
          </p>
        </section>
      </div>
    </div>
  );
}
