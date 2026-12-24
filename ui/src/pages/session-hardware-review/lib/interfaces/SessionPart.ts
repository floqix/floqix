import type { AgentState } from '@/components/claude-input/subagents';
import type { Load } from './Load.ts';
import type { SessionProgram } from './SessionProgram.ts';

// One of the parts that a session's use of the machine splits into, by what runs it
// (kind): claude's own process, which runs every agent's thinking; the main agent's
// commands; a subagent's; or the MCP servers. What tells it apart (key), its name and a
// few words on it (detail), how it's doing (state), when it started and ended, in seconds
// on the simulation's clock, the most its programs have taken between them (peak), what
// they took at each reading kept, the oldest first (history), its programs, the running
// ones first (programs), and how many commands it ran that ended before they could be
// measured (shortCommands).
export interface SessionPart {
  key: string;
  kind: 'claude' | 'main' | 'subagent' | 'servers';
  name: string;
  detail: string;
  state: AgentState;
  startedAt: number;
  endedAt?: number;
  peak: Load;
  history: readonly Load[];
  programs: readonly SessionProgram[];
  shortCommands: number;
}
