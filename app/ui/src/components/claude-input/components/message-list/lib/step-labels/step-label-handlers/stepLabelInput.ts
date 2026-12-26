// The tool call to name, as every handler gets it. Each tool's own input extends it with what
// that tool was called with.
import type { ToolStep } from '../../../../../../../lib/bridge.ts';

export class StepLabelInput {
  readonly step: ToolStep;

  constructor(step: ToolStep) {
    this.step = step;
  }

  // The text the tool was called with under key, or undefined when there's none.
  text(key: string) {
    const value = this.step.input?.[key];
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
  }
}
