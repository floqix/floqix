import type { HostClaudeProgress } from '../../../../lib/host-clients/host-client/host-claude-cli/interfaces/HostClaudeProgress.main.ts';
import type { ModelPick } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { KeptCustomizations } from '../../../../lib/customizations/customized-projects/session-customizations/interfaces/KeptCustomizations.main.ts';
import type { HeldAnswer } from './HeldAnswer.main.ts';
import type { KeptCallTimes } from './KeptCallTimes.main.ts';
import type { KeptGrants } from './KeptGrants.main.ts';
import type { KeptRun } from './KeptRun.main.ts';

// What the app keeps of a claude at work on a host, to take it up when it opens again (see
// HostClaudeRecords, and TabClaudeManager.takeUp), beyond what claude's own messages say, which
// the app reads again then: the tab whose chat it works for (tabId), the host (hostId), the
// session's folder there (cwd), and how far the app had got with it (progress); what its
// project gave it as it started (customizations), which may have changed since, and which a
// record from before projects gave any leaves out; the session it works in, its permission
// mode as claude names it (mode), and the model and effort level picked (pick); the run it works
// on (run); the answer held back at the end of its last turn (held); the messages that wait for
// it (waiting), the next first; the IDs of the messages it hasn't taken in (untaken), and of the
// requests that wait on you (asked); what you've allowed for the session (grants); when its
// subagents and commands started and ended (times); and when its last report of your plan's usage
// came (rateLimitAt).
export interface HostClaudeRecord {
  tabId: number;
  hostId: number;
  cwd?: string;
  progress: HostClaudeProgress;
  customizations?: KeptCustomizations;
  session?: string;
  mode: string;
  pick: ModelPick;
  run?: KeptRun;
  held?: HeldAnswer;
  waiting: { id: string; content: MessageContent; wanted: string; pick: ModelPick }[];
  untaken: string[];
  asked: string[];
  grants: KeptGrants;
  times: KeptCallTimes;
  rateLimitAt: number;
}
