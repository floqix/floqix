import { PlanLimitState } from './planLimitState.ts';

// A limit that Claude Code neither warns is near nor says is reached.
export class NormalLimitState extends PlanLimitState {
  readonly text = 'normal';
  readonly pressing = 0;
}
