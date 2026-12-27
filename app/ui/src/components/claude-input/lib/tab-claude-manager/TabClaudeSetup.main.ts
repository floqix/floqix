import type { AllSessions } from '../../../../lib/allSessions.main.ts';
import type { HostClaudeRecord } from '../interfaces/HostClaudeRecord.main.ts';
import type { HostClaudeRecords } from './hostClaudeRecords.main.ts';
import type { TabClaude } from './tab-claude/tabClaude.main.ts';

// What a tab's claude (TabClaude) is given by TabClaudeManager, which keeps every tab's: what it
// needs of the other tabs' sessions, and of where the app keeps what's its, so that it knows
// nothing of the others itself.
export interface TabClaudeSetup {
  // Every session the app has, which the app's own MCP server answers Claude about (see
  // AppMcpServer).
  sessions: AllSessions;
  // The folder the skills installed in the chat's session are linked into, for claude to load
  // (see SessionSkills).
  skillsFolder: string;
  // The records of the claudes at work on hosts (see HostClaudeRecorder).
  records: () => HostClaudeRecords;
  // Called once claude stops being the one the tab with the ID tabId works with, as it ends.
  leftTab: (tabId: number, claude: TabClaude) => void;
  // The record of a claude that was left running when the app last quit, to take up.
  left?: HostClaudeRecord;
}
