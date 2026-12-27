import type { CutPayload } from '../../../lib/bridge.ts';

// Tells a tool's answer that was too big to keep (see StepPayloads in
// tab-claude-manager/stepPayloads.main.ts) from the text of one that was kept, as a
// ToolStep's result may be either.
export class CutPayloads {
  // Whether value is the placeholder of an answer that wasn't kept.
  static isCut(value: unknown): value is CutPayload {
    return typeof value === 'object' && value !== null && 'cut' in value && value.cut === true && 'size' in value && typeof value.size === 'number';
  }
}
