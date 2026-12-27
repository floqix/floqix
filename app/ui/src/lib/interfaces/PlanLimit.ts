// One of the usage limits of your Claude plan, as claude reports it during a turn (see
// UsageLimits in src/components/claude-input/lib/tab-claude-manager/tab-claude/usageLimits.main.ts): the
// window it covers, as claude names it ('five_hour', 'seven_day', 'seven_day_opus', ...);
// how much of it is used (percent, 0 to 100); when it starts again (resetsAt, a
// Date.now() time), when claude says; and its state: whether Claude Code warns that it's
// near ('nearing'), says it's reached ('reached'), or says it's reached while usage credits
// pay for what's used past it ('credits'), or none of these ('normal'), which
// PlanLimitStates.of, in src/lib/plan-limit-state/, turns into its PlanLimitState.
export interface PlanLimit {
  window: string;
  percent: number;
  resetsAt?: number;
  state: string;
}
