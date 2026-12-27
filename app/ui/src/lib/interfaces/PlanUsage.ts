import type { PlanLimit } from './PlanLimit.ts';

// How much of your Claude plan is used, as claude reported it during a turn (see
// UsageLimits in src/components/claude-input/lib/tab-claude-manager/tab-claude/usageLimits.main.ts): each
// of its limits that claude reported (limits), and when claude reported them (readAt, a
// Date.now() time).
export interface PlanUsage {
  limits: PlanLimit[];
  readAt: number;
}
