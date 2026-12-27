import { PlanLimitState } from './planLimitState.ts';

// A limit that Claude Code warns is near.
export class NearingLimitState extends PlanLimitState {
  readonly text = 'nearing';
  readonly pressing = 1;
}
