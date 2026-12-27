// Reads the change a write made (see WriteDiff.of), or why it failed.
import { StepPayloads } from '../../../../stepPayloads.main.ts';
import { WriteDiff } from '../../../../writeDiff.main.ts';
import { ToolResultHandler } from '../toolResultHandler.main.ts';
import type { ToolResultInput } from '../toolResultInput.main.ts';
import { ToolResultOutput } from '../toolResultOutput.main.ts';

export class WriteToolResultHandler extends ToolResultHandler {
  isMatch(given: ToolResultInput) {
    return given.step.kind === 'write';
  }

  handle(given: ToolResultInput) {
    const { step, text, details, call } = given;
    if (step.status === 'failed') return new ToolResultOutput({ error: text.slice(0, StepPayloads.MAX_PAYLOAD) });
    return new ToolResultOutput(WriteDiff.of(step.input, details, call));
  }
}
