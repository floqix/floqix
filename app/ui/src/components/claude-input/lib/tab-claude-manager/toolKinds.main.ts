// Runs in the main process (see the top of main.ts): which kind each of claude's tools is,
// which says how the chat shows a call to it.
import type { ToolStep } from '../../../../lib/bridge.ts';
import { AskedQuestions } from '../askedQuestions.main.ts';

export class ToolKinds {
  // The tools that change a file. The chat shows each with its diff.
  private static readonly WRITE_TOOLS = new Set(['Edit', 'MultiEdit', 'Write', 'NotebookEdit']);

  // The tools that run a shell command. claude names its shell tool after the shell it
  // runs, so either may come.
  private static readonly COMMAND_TOOLS = new Set(['Bash', 'PowerShell']);

  // The tool that starts a subagent: Agent, which Claude Code called Task before.
  private static readonly AGENT_TOOLS = new Set(['Agent', 'Task']);

  // How the chat shows a call to the tool named tool (see kind at the top of
  // claudeSteps.main.ts). A permission request for one is shown the same way (see
  // permissionRequests.main.ts).
  static of(tool: string): ToolStep['kind'] {
    if (ToolKinds.WRITE_TOOLS.has(tool)) return 'write';
    if (ToolKinds.COMMAND_TOOLS.has(tool)) return 'command';
    if (tool === AskedQuestions.TOOL) return 'question';
    return ToolKinds.AGENT_TOOLS.has(tool) ? 'agent' : 'tool';
  }
}
