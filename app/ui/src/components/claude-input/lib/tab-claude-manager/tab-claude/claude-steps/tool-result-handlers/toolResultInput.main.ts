// A tool call whose result has come, as every handler of one gets it: the call's step, whose
// status says already whether it failed; the result's text; the details claude reports beside
// it, if any; and for a write, what Claude called it with, whole (call).
import type { ToolStep } from '../../../../../../../lib/bridge.ts';
import type { ToolUseResult } from '../../../../../../../lib/claude-client/interfaces/ToolUseResult.main.ts';

export class ToolResultInput {
  readonly step: ToolStep;
  readonly text: string;
  readonly details: ToolUseResult | undefined;
  readonly call: Record<string, unknown> | undefined;

  constructor(step: ToolStep, text: string, details: ToolUseResult | undefined, call: Record<string, unknown> | undefined) {
    this.step = step;
    this.text = text;
    this.details = details;
    this.call = call;
  }
}
