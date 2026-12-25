// The base class of what names the calls of one tool (see StepLabelHandlers).
import type { StepLabel } from './stepLabel.ts';
import type { StepLabelInput } from './stepLabelInput.ts';

export abstract class StepLabelHandler {
  // Whether given is a call of this tool.
  abstract isMatch(given: StepLabelInput): boolean;

  // Names the call, once isMatch has said that given is one of this tool's.
  abstract handle(given: StepLabelInput): StepLabel;
}
