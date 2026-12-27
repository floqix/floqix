import type { WrittenStep } from './WrittenStep.ts';

// What Claude wrote between its tool calls.
export interface TextStep extends WrittenStep {
  type: 'text';
}
