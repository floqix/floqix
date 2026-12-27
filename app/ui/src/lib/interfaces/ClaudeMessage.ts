import type { ChatMessage } from './ChatMessage.ts';

// Claude's reply, with how long it worked on it (workedMs), when it came (at), the
// answer's ID (answerId, see Answer), the steps it took on the way, and where the
// conversation can be forked at it (forkPoint), which a reply from before forks, or one
// Claude wrote nothing for, such as a slash command's, doesn't have. It has no files,
// runId or steerId.
export interface ClaudeMessage extends ChatMessage {
  role: 'claude';
  text: string;
  at: number;
  workedMs: number;
  answerId: string;
}
