import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { ClaudeOptions } from './ClaudeOptions.main.ts';

// A message you've sent that starts a run in a chat, for the chat's claude to answer (see
// TabClaudeManager.ask): the ID of its run (runId; see ChatRuns), and what it says to claude, with the
// files attached to it (content), beside the options that claude answers it with.
export interface SentMessage extends ClaudeOptions {
  runId: string;
  content: MessageContent;
}
