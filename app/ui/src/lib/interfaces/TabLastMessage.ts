import type { Numbered } from './Numbered.ts';

// A tab's ID (see Numbered) and when you last sent a message in it (lastMessageAt, a
// Date.now() time), or undefined if you never have. Code that reads only these, such as
// TaskPrompt, which asks a new session to work on a task and one that has worked on it to
// pick it up again, takes this rather than a whole Tab.
export interface TabLastMessage extends Numbered {
  lastMessageAt?: number;
}
