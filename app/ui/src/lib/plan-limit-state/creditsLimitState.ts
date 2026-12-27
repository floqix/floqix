import { PlanLimitState } from './planLimitState.ts';

// A limit that Claude Code says is reached, while usage credits pay for what's used past it.
export class CreditsLimitState extends PlanLimitState {
  readonly text = 'credits';
  readonly pressing = 2;
}
