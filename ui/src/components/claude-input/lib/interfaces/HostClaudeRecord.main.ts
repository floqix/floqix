import type { HostClaudeProgress } from '../../../../lib/host-claude-cli/interfaces/HostClaudeProgress.main.ts';
import type { Answer, AnswerContent, ModelPick, PermissionMode } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../attachments/attachments.main.ts';
import type { CallTimes } from './CallTimes.main.ts';
import type { KeptGrants } from './KeptGrants.main.ts';

// What the app keeps of a claude at work, on a host or on the local machine, to take it up when it opens again (see
// HostClaudeRecords, and TabClaude.takeUp), beyond what claude's own messages say, which
// the app reads again then: the tab whose chat it works for (tabId), the host (hostId), or
// none on the local machine, the
// session's folder there (cwd), and how far the app had got with it (progress); the session
// it works in, its permission mode as claude names it (mode), and the model and effort level
// picked (pick); the run it works on (run), with when claude started on what it's answering
// now, whether you've stopped it, its answers that the conversation wasn't saved with yet,
// and how many it has had (numbered); the answer held back at the end of its last turn
// (held); the messages that wait for it (waiting), the next first; the IDs of the messages
// it hasn't taken in (untaken), and of the requests that wait on you (asked); what you've
// allowed for the session (grants); when its subagents and commands started and ended
// (times); and when its last report of your plan's usage came (rateLimitAt).
export interface HostClaudeRecord {
  tabId: number;
  hostId: number | undefined;
  cwd: string | undefined;
  progress: HostClaudeProgress;
  session: string | undefined;
  mode: string;
  pick: ModelPick;
  run: { id: string; turnStartedAt: number; stopping: boolean; answers: Answer[]; numbered: number } | undefined;
  held: { answer: AnswerContent; at: number } | undefined;
  waiting: { id: string; content: MessageContent; wanted: PermissionMode; pick: ModelPick }[];
  untaken: string[];
  asked: string[];
  grants: KeptGrants;
  times: Record<string, CallTimes>;
  rateLimitAt: number;
}
