import type { CallTimes } from './CallTimes.main.ts';

// When each subagent and command in the background that a claude still follows started,
// and when it ended (see CallTimes), by its call's ID, as the app keeps them for an app
// that opens again (see ClaudeSteps.times and HostClaudeRecord), as claude's messages,
// read again then, don't say.
export interface KeptCallTimes {
  [callId: string]: CallTimes;
}
