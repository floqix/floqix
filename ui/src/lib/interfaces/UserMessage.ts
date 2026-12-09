import type { SentFile } from './SentFile.ts';

// A message you sent, when (at), with the files attached to it. One that started a run
// keeps the run's ID (runId), and one steered into a run its own ID (steerId), which
// claude keeps as the message's ID in its session too, once it has taken it in.
export interface UserMessage {
  role: 'user';
  text: string;
  at: number;
  files?: SentFile[];
  runId?: string;
  steerId?: string;
  restored?: boolean;
  answerId?: undefined;
  workedMs?: undefined;
  steps?: undefined;
  forkPoint?: undefined;
}
