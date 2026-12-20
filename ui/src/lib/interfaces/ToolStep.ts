import type { FileChange } from './FileChange.ts';
import type { CutPayload } from './CutPayload.ts';
import type { AgentDetails } from './AgentDetails.ts';
import type { BackgroundCommand } from './BackgroundCommand.ts';

// A tool call, by the tool's name (tool). kind says how the chat shows it: 'write' for a
// tool that changes a file, 'command' for one that runs a shell command, 'agent' for one
// that starts a subagent, and 'tool' for the rest. status is 'running' until its result
// comes, then 'done', or 'failed' when claude says the call failed, or 'stopped' when you
// stopped Claude while it ran. input is what Claude called it with, cut down. Once it's
// done, a command has output, the end of what it
// printed (outputCut when that's not all), and exitCode when it exited non-zero; a write
// has file, the change it made, or error when it failed; and an agent, and any other
// tool, has result, its answer. An agent also has agent, what claude says of its
// subagent as it works, and a command that runs in the background has background, what
// claude says of it as it runs, after its call has returned.
export interface ToolStep {
  id: string;
  type: 'tool';
  tool: string;
  kind: 'write' | 'command' | 'agent' | 'tool';
  status: 'running' | 'done' | 'failed' | 'stopped';
  input: Record<string, unknown>;
  parent?: string;
  output?: string;
  outputCut?: boolean;
  exitCode?: number;
  file?: FileChange;
  error?: string;
  result?: string | CutPayload;
  agent?: AgentDetails;
  background?: BackgroundCommand;
}
