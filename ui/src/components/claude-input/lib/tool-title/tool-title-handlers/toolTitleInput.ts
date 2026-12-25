// The tool call to title, as every handler gets it. Each tool's own input extends it with what
// that tool was called with.
import type { ToolStep } from '../../../../../lib/bridge.ts';

export class ToolTitleInput {
  readonly step: ToolStep;

  constructor(step: ToolStep) {
    this.step = step;
  }

  // What the tool was called with under key, whatever it is.
  value(key: string): unknown {
    return this.step.input?.[key];
  }

  // The text the tool was called with under key, or undefined when there's none.
  text(key: string) {
    const value = this.value(key);
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
  }
}
