import type { AnswerDetails } from './AnswerDetails.ts';

// What claude answered: its reply, what went wrong (error), or that you stopped it before
// it answered (stopped), with the rest it said. It has just one of reply, error and
// stopped. An error with signIn says that Claude isn't signed in on the chat's host, or
// that Claude Code isn't installed there, for the chat to see to it there (see
// SignInCard).
export interface AnswerContent extends AnswerDetails {
  reply?: string;
  error?: string;
  signIn?: true;
  stopped?: true;
}
