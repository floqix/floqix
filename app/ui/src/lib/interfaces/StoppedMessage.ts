import type { ChatMessage } from './ChatMessage.ts';

// Where you stopped Claude before it answered, with how long it worked first, the steps
// it took (see stop in ClaudeInput.tsx), and where the conversation can be forked after
// it (forkPoint), which a stop from before stopped turns could be forked, or one that
// came before claude started, doesn't have. It has no text, at, files, runId or steerId.
export interface StoppedMessage extends ChatMessage {
  role: 'stopped';
  workedMs: number;
  answerId: string;
}
