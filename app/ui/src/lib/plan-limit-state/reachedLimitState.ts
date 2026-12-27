import { PlanLimitState } from './planLimitState.ts';

// A limit that Claude Code says is reached.
export class ReachedLimitState extends PlanLimitState {
  readonly text = 'reached';
  readonly pressing = 3;
}
