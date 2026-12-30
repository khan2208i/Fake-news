import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUIZ_QUESTIONS } from '../data/seedData';
import { formatDateTime } from '../utils';

export function QuizPage() {
  const { quizProgress, recordQuizAttempt, navigate } = useApp();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUIZ_QUESTIONS[index];
  const progressPct = Math.round(((index + (selected !== null ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100);

  const handleChoose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= QUIZ_QUESTIONS.length) {
      const finalScore = score;
      recordQuizAttempt(finalScore, QUIZ_QUESTIONS.length);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
            Interactive Media Literacy Quiz
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Test your judgment across {QUIZ_QUESTIONS.length} scenarios. Progress is saved locally in your browser.
          </p>
        </div>
        <div className="text-right text-xs text-neutral-500 font-mono tabular-nums">
          <p>Best score: {quizProgress.bestScore}%</p>
          <p>Attempts: {quizProgress.attempts}</p>
        </div>
      </div>

      <div className="h-1.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
        <div
          className="h-full bg-red-600 transition-all duration-300"
          style={{ width: `${finished ? 100 : progressPct}%` }}
        />
      </div>

      {finished ? (
        <div className="p-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-5 text-center animate-enter">
          <p className="text-xs font-mono text-neutral-500">Quiz Complete</p>
          <h2 className="font-display text-4xl font-bold tabular-nums text-neutral-950 dark:text-white">
            {score} / {QUIZ_QUESTIONS.length}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
            You answered {Math.round((score / QUIZ_QUESTIONS.length) * 100)}% accurately.
            {quizProgress.lastCompletedAt && ` Last attempt recorded ${formatDateTime(quizProgress.lastCompletedAt)}.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
            <button
              type="button"
              onClick={() => navigate('learn')}
              className="px-5 py-2.5 text-sm font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Review Guides
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 sm:p-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-6">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>
              Question {index + 1} of {QUIZ_QUESTIONS.length} · {current.topic}
            </span>
            <span className="font-mono tabular-nums">Score: {score}</span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white leading-snug">
            {current.question}
          </h2>

          <div className="space-y-3">
            {current.options.map((opt, idx) => {
              const chosen = selected === idx;
              const isCorrect = idx === current.correctIndex;
              let style =
                'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600';
              if (selected !== null) {
                if (isCorrect) {
                  style = 'border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800';
                } else if (chosen) {
                  style = 'border-red-600 bg-red-50 dark:bg-red-950/30';
                } else {
                  style = 'border-neutral-200 dark:border-neutral-800 opacity-50';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleChoose(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-md border text-sm flex items-center justify-between gap-3 transition-colors ${style}`}
                >
                  <span>{opt}</span>
                  {selected !== null && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-neutral-900 dark:text-white shrink-0" />
                  )}
                  {selected !== null && chosen && !isCorrect && (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-4 animate-enter">
              <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                <span className="font-semibold text-neutral-950 dark:text-white">
                  {selected === current.correctIndex ? 'Correct: ' : 'Explanation: '}
                </span>
                {current.explanation}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 text-sm font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 rounded-md hover:opacity-90"
              >
                {index + 1 >= QUIZ_QUESTIONS.length ? 'Finish Quiz' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
