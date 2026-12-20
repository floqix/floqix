import type { StepIcon } from '../../stepLabels.ts';

// A tool call's name (see stepLabel).
export interface StepLabel {
  done: string;
  live: string;
  target?: string;
  targetTitle?: string;
  icon: StepIcon;
}
