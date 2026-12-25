import type { Step } from '../bridge.ts';
import type { ForkPoint } from './ForkPoint.ts';

// What went wrong in place of a reply, with how long Claude worked first and the steps it
// took, when it was an answer; or a note from the app, such as that it closed before
// Claude answered (see RestoredChats.messagesOf), which has neither. One that came
// after claude took in the message has where the conversation went on from it
// (forkPoint), which a rollback of the turn after it goes back to (see
// Rollback.points). One with signIn says that Claude isn't signed in on the chat's host, or
// that Claude Code isn't installed there, which the chat offers to see to while it's the
// last message (see SignInCard).
export interface ErrorMessage {
  role: 'error';
  text: string;
  signIn?: true;
  workedMs?: number;
  answerId?: string;
  steps?: Step[];
  forkPoint?: ForkPoint;
  restored?: boolean;
  at?: undefined;
  files?: undefined;
  runId?: undefined;
  steerId?: undefined;
}
