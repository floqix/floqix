import type { SentFile } from './SentFile.ts';

// A message you sent, when (at), with the files attached to it. One that started a run
// keeps the run's ID (runId), and one steered into a run its own ID (steerId), which
// claude keeps as the message's ID in its session too, once it has taken it in. One that
// went again once Claude was signed in on the chat's host says so (signedIn), with the
// account's email address when claude names one (see MessageToResend).
export interface UserMessage {
  role: 'user';
  text: string;
  at: number;
  files?: SentFile[];
  runId?: string;
  steerId?: string;
  signedIn?: { account?: string };
  restored?: boolean;
  answerId?: undefined;
  workedMs?: undefined;
  steps?: undefined;
  forkPoint?: undefined;
}
