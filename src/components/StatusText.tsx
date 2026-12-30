import type { FactualVerdict, SignalAssessment, WorkflowStatus } from '../types';

export function getVerdictTextClass(verdict: FactualVerdict): string {
  switch (verdict) {
    case 'Supported by available evidence':
      return 'text-neutral-900 dark:text-neutral-100';
    case 'Contradicted by available evidence':
      return 'text-red-600 dark:text-red-400';
    case 'Mixed or partially supported':
      return 'text-amber-700 dark:text-amber-400';
    case 'Insufficient evidence':
    case 'Needs human verification':
    default:
      return 'text-neutral-600 dark:text-neutral-300';
  }
}

export function getWorkflowTextClass(status: WorkflowStatus): string {
  switch (status) {
    case 'Contradicted':
      return 'text-red-600 dark:text-red-400';
    case 'Verified':
      return 'text-neutral-950 dark:text-white font-semibold';
    case 'Evidence Found':
      return 'text-amber-700 dark:text-amber-400';
    default:
      return 'text-neutral-600 dark:text-neutral-400';
  }
}

export function getSignalLevelClass(level: SignalAssessment['level']): string {
  switch (level) {
    case 'High Concern':
      return 'text-red-600 dark:text-red-400 font-semibold';
    case 'Moderate Concern':
      return 'text-amber-700 dark:text-amber-400 font-medium';
    case 'Low Concern':
      return 'text-neutral-700 dark:text-neutral-300';
    default:
      return 'text-neutral-500 dark:text-neutral-500';
  }
}
