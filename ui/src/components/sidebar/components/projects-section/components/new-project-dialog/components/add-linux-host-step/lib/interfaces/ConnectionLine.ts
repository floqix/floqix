import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';

// The line under Add a host's command that says where connecting to the host has got to (see
// ConnectionWords): its state, what's happening, what comes of it (detail), and what to know
// or check meanwhile, a sentence or two each (notes).
export interface ConnectionLine {
  state: SetupStepState;
  title: string;
  detail?: string;
  notes: string[];
}
