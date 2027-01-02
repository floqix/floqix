import type { AllSessions } from '../../../../../lib/allSessions.main.ts';
import type { HostClaudeRecord } from '../../interfaces/HostClaudeRecord.main.ts';
import type { HostClaudeRecords } from '../hostClaudeRecords.main.ts';
import type { SessionAdditions } from './SessionAdditions.main.ts';
import type { TabClaude } from '../tab-claude/tabClaude.main.ts';

// What a tab's claude (TabClaude) is given by TabClaudeManager, which keeps every tab's: what it
// needs of the other tabs' sessions, of where the app keeps what's its, and of what its session has
// (see SessionAdditions), so that it knows nothing of the others itself.
export interface TabClaudeSetup extends SessionAdditions {
  // Every session the app has, which the app's own MCP server answers Claude about (see
  // AppMcpServer).
  sessions: AllSessions;
  // The records of the claudes at work on hosts (see HostClaudeRecorder).
  records: () => HostClaudeRecords;
  // Called once claude stops being the one the tab with the ID tabId works with, as it ends.
  leftTab: (tabId: number, claude: TabClaude) => void;
  // The record of a claude that was left running when the app last quit, to take up.
  left?: HostClaudeRecord;
}
