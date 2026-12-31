import type { UpcomingRun } from '../../../../lib/interfaces/UpcomingRun.ts';

// What you sent last, while it's to go again now that Claude is signed in on the chat's
// host (see sendAgain in ClaudeInput.tsx): its new run (see UpcomingRun), and the account
// Claude is signed in as, when claude names one.
export interface ResentMessage extends UpcomingRun {
  account?: string;
}
