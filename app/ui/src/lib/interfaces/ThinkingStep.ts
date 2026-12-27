import type { WrittenStep } from './WrittenStep.ts';

// The summary of Claude's thinking, when claude sends one.
export interface ThinkingStep extends WrittenStep {
  type: 'thinking';
}
