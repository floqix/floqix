// The title of a tool call, in the words the Claude Code extension for VS Code gives
// each of Claude Code's tools, as the user asked: on a subagent's timeline (see
// TimelineStep), and on a subagent's card in the chat's map of them (see AgentCard),
// for what it's doing and the calls it made. Our own code, written to read as the
// extension's titles do.

import { Subagents } from '@/components/claude-input/subagents';
import { ClaudeSteps } from '@/components/claude-input/components/message-list/claudeSteps';
import type { ToolStep } from '@/lib/bridge';
import type { ToolCallTitle } from './lib/interfaces/ToolCallTitle';

export class ToolTitle {
  // The title of a tool call (step; see ToolCallTitle).
  static of(step: ToolStep): ToolCallTitle {
    const input = step.input ?? {};
    const text = (key: string) => (typeof input[key] === 'string' && input[key].trim() ? input[key].trim() : undefined);
    if (Subagents.isAgentCall(step)) return { name: 'Agent:', detail: text('description') };
    if (step.kind === 'command') {
      // The description Claude gave the command, or else its first line.
      return { name: step.tool, detail: text('description') ?? text('command')?.split(/\r?\n/)[0] };
    }
    if (step.kind === 'write') {
      const path = step.file?.path ?? text('file_path');
      const name = step.tool === 'NotebookEdit' ? 'Edit Notebook Cell' : step.tool;
      return path ? { name, detail: ClaudeSteps.fileBasename(path) } : { name, note: 'file' };
    }
    switch (step.tool) {
      case 'Read': {
        const path = text('file_path');
        return path ? { name: 'Read', detail: ClaudeSteps.fileBasename(path), note: ToolTitle.readNote(input) } : { name: 'Read', note: 'file' };
      }
      case 'Glob':
        return { name: 'Glob', detail: `pattern: "${input.pattern ?? ''}"` };
      case 'Grep': {
        const where = [text('path') && `in ${text('path')}`, text('glob') && `glob: ${text('glob')}`, text('type') && `type: ${text('type')}`].filter(Boolean);
        return { name: 'Grep', detail: `"${input.pattern ?? ''}"${where.length > 0 ? ` (${where.join(', ')})` : ''}` };
      }
      case 'WebFetch':
        return { name: 'Web Fetch', detail: text('url') };
      case 'TodoWrite':
        return { name: 'Update Todos' };
      case 'Skill':
        return { name: text('skill')?.replace(/^\//, '') ?? 'Skill', detail: 'skill' };
      default: {
        const mcp = /^mcp__(.+?)__(.+)$/.exec(step.tool ?? '');
        return { name: mcp ? `${ToolTitle.serverName(mcp[1])} [${mcp[2]}]` : (step.tool ?? 'Tool') };
      }
    }
  }

  // What the line number in a read's note says: "(lines 10-59)" when it read a stretch
  // of the file, "(from line 10)" when it read on from a line, and nothing for the whole.
  private static readNote(input: Record<string, unknown>) {
    if (typeof input.offset !== 'number') return undefined;
    const first = input.offset || 1;
    return typeof input.limit !== 'number' ? `(from line ${first})` : `(lines ${first}-${first + input.limit - 1})`;
  }

  // An MCP server's name as words: "claude_ai_Google_Drive" as "Claude AI Google Drive".
  private static serverName(name: string) {
    return name
      .split(/[_-]+/)
      .filter(Boolean)
      .map((word) => (word.toLowerCase() === 'ai' ? 'AI' : word.charAt(0).toUpperCase() + word.slice(1)))
      .join(' ');
  }
}
