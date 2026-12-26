// When a subagent or a command in the background started, and when it ended, if it has, as
// Date.now() times (see ClaudeSteps.times).
export interface CallTimes {
  startedAt: number;
  endedAt?: number;
}
