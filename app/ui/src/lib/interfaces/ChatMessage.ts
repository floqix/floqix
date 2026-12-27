import type { ForkPoint } from './ForkPoint.ts';
import type { SentFile } from './SentFile.ts';
import type { Step } from './Step.ts';

// A message in a chat's conversation, by who it's from (role): 'user' for one you sent
// (UserMessage), 'claude' for Claude's reply (ClaudeMessage), 'error' for what went wrong
// in place of one (ErrorMessage), and 'stopped' for where you stopped Claude
// (StoppedMessage), each an interface of its own that extends this one, and that says
// which of these fields it has. MessageRoles tells them apart (in src/lib/).
// restored marks one that came with the conversation when the chat opened, which is drawn
// in place rather than animated in (see RestoredChats.messagesOf).
export interface ChatMessage {
  role: string;
  text?: string;
  at?: number;
  files?: SentFile[];
  runId?: string;
  steerId?: string;
  workedMs?: number;
  answerId?: string;
  steps?: Step[];
  forkPoint?: ForkPoint;
  restored?: boolean;
}
