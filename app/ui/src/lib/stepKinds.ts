import type { Step, TextStep, ThinkingStep, ToolStep, WrittenStep } from './bridge.ts';

// Tells the kinds of a step Claude takes apart (see Step): what it wrote, the summary of
// its thinking, and a tool call.
export class StepKinds {
  // Whether step is what Claude wrote between its tool calls.
  static isText(step: Step): step is TextStep {
    return step.type === 'text';
  }

  // Whether step is the summary of Claude's thinking.
  static isThinking(step: Step): step is ThinkingStep {
    return step.type === 'thinking';
  }

  // Whether step is what Claude wrote, its text or the summary of its thinking, rather
  // than a tool call.
  static isWritten(step: Step): step is WrittenStep {
    return StepKinds.isText(step) || StepKinds.isThinking(step);
  }

  // Whether step is a tool call.
  static isTool(step: Step): step is ToolStep {
    return step.type === 'tool';
  }
}
