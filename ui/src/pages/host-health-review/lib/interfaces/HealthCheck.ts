import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';

// One thing the app checks on a host (name), how it went (state), with the states of Add a
// host's steps, and what came of it (detail).
export interface HealthCheck {
  name: string;
  state: SetupStepState;
  detail?: string;
}
