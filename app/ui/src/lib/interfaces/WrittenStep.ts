import type { Step } from './Step.ts';

// A step of what Claude wrote, rather than a tool call: the text it wrote between its tool
// calls (TextStep), or the summary of its thinking (ThinkingStep), which extend this.
export interface WrittenStep extends Step {
  text: string;
}
