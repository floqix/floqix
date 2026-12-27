// The state of one of your plan's usage limits (see PlanLimit), each a class of its own that
// extends this one, and PlanLimitStates the list of them all. Its text is the state as the
// main process sends it; pressing is how pressing it is, so that what speaks of one limit
// speaks of the most pressing (see UsageWarning): reached, then reached with usage credits
// paying, then near, then none of these.
export abstract class PlanLimitState {
  abstract readonly text: string;
  abstract readonly pressing: number;
}
