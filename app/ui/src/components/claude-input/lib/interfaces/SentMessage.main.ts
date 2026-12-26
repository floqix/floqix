import type { WebContents } from 'electron';
import type { ForkPoint, ModelPick, PermissionMode } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';

// A message you've sent that starts a run in a chat, with what it takes to have the chat's
// claude answer it (see MessageDispatcher): the page you sent it from (page), which is told what
// comes of it; the ID of its run (runId; see ChatRuns), and that of the tab whose chat it's in
// (tabId); what it says to claude, with the files attached to it (content); the permission mode
// it goes in, and the model and effort level picked for it (pick); the session the chat goes on
// in (sessionId), and for a fork's first message, where the fork starts from (forkFrom); and
// the session's folder (cwd), on the host whose client host is, or without one, on the local
// machine.
export interface SentMessage {
  page: WebContents;
  runId: string;
  tabId: number;
  content: MessageContent;
  permissionMode: PermissionMode;
  pick: ModelPick;
  sessionId: string | null;
  forkFrom: ForkPoint | null;
  cwd: string | undefined;
  host: HostClient | undefined;
}
