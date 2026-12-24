// How the chat names the steps Claude takes on the way to an answer (see
// src/components/claude-input/claudeSteps.main.ts for what a step is): what each tool
// call did, in the words a person would use ("Read a.ts", "Searched for TODO"), whether
// it's still under way, and whether it failed. Grouping a turn's steps is MessageList's,
// and summing up a run of tool calls is StepRun's.
//
// Adapted from the reference design's names for an agent's steps; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for Claude Code's own
// tools and the steps this app keeps; and a command named by the description Claude
// gives it, rather than by reading the command line. Left out: plans and approvals. A
// subagent is drawn as the Claude Code extension for VS Code draws one, as the user
// asked (see AgentStep).
//
// Its test loads it in Node, which doesn't know the @/ alias, so it imports by path.
import type { Step, ToolStep } from '../../../../lib/bridge.ts';
import type { StepLabel } from './lib/interfaces/StepLabel.ts';

// The mark beside each kind of step (see StepRow).
export type StepIcon = 'run' | 'write' | 'file-new' | 'read' | 'search' | 'find' | 'list' | 'web' | 'tool' | 'plan';

export class StepLabels {
  // The label of a command with neither a description nor a program to name it by.
  private static readonly GENERIC_COMMAND: StepLabel = { done: 'Ran command', live: 'Running command', icon: 'run' };

  // The last part of a path, for a row too narrow for the whole of it. Paths split on both
  // / and \, as either may come.
  static fileBasename(path: string) {
    const trimmed = path.replace(/[\\/]+$/, '');
    return StepLabels.splitPath(trimmed).name || trimmed;
  }

  // A path in two: its folders, up to and with the last / or \, as either may come, and
  // the name after them.
  static splitPath(path: string) {
    const nameStart = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1;
    return { folders: path.slice(0, nameStart), name: path.slice(nameStart) };
  }

  // A file's path from the folder Claude works in (folder), such as src\a.ts, when the
  // file is in it, or else the absolute path. Either path may be written with / or \, so
  // the two match either way, but only in the same case, which every system can count on.
  static pathInFolder(path: string, folder: string | undefined) {
    const base = folder?.replace(/[\\/]+$/, '');
    if (!path || !base) return path;
    const slashes = (text: string) => text.replaceAll('\\', '/');
    const prefix = `${slashes(base)}/`;
    return path.length > prefix.length && slashes(path).startsWith(prefix) ? path.slice(prefix.length) : path;
  }

  // The path a file Claude changes (step, a write) is named by: from the folder Claude
  // works in (cwd), as pathInFolder gives it.
  static writePath(step: ToolStep, cwd: string | undefined) {
    const called = step.input?.file_path;
    return StepLabels.pathInFolder(step.file?.path ?? (typeof called === 'string' ? called : ''), cwd);
  }

  // A tool call's name for one of Claude Code's own tools: { done, live, target,
  // targetTitle, icon }, done for the row once the step is over ("Read") and live while
  // it runs ("Reading"), target what it acted on ("a.ts"), and targetTitle the whole of a
  // shortened target. Undefined for a tool this doesn't know, such as one an MCP server
  // gives Claude: its row names it by its name (see toolName).
  static stepLabel(step: ToolStep): StepLabel | undefined {
    const input = step.input ?? {};
    const text = (key: string) => {
      const value = input[key];
      return typeof value === 'string' && value.trim() ? value.trim() : undefined;
    };
    if (step.kind === 'command') {
      // Claude says what each command is for, which says more than the program it runs.
      const description = text('description');
      if (description) return { done: description, live: description, icon: 'run' };
      const program = text('command')?.split(/\s+/)[0];
      return program ? { done: 'Ran', live: 'Running', target: StepLabels.fileBasename(program), icon: 'run' } : StepLabels.GENERIC_COMMAND;
    }
    if (step.kind === 'write') {
      const added = step.file?.added;
      const verbs = added ? ['Created', 'Creating'] : ['Edited', step.tool === 'Write' ? 'Writing' : 'Editing'];
      return { done: verbs[0], live: verbs[1], ...StepLabels.fileTarget(step.file?.path ?? text('file_path')), icon: added ? 'file-new' : 'write' };
    }
    switch (step.tool) {
      case 'Read': {
        const file = text('file_path') ?? text('path');
        return file
          ? { done: 'Read', live: 'Reading', ...StepLabels.fileTarget(file), icon: 'read' }
          : { done: 'Read file', live: 'Reading file', icon: 'read' };
      }
      case 'Grep': {
        const pattern = text('pattern');
        return pattern
          ? { done: 'Searched for', live: 'Searching for', target: pattern, icon: 'search' }
          : { done: 'Searched files', live: 'Searching files', icon: 'search' };
      }
      case 'Glob':
        return { done: 'Found files', live: 'Finding files', target: text('pattern'), icon: 'find' };
      case 'LS': {
        const folder = text('path');
        return !folder || folder === '.' || folder === './'
          ? { done: 'Listed files', live: 'Listing files', icon: 'list' }
          : { done: 'Listed', live: 'Listing', ...StepLabels.fileTarget(folder), icon: 'list' };
      }
      case 'WebSearch': {
        const query = text('query');
        return query
          ? { done: 'Searched the web for', live: 'Searching the web for', target: query, icon: 'web' }
          : { done: 'Searched the web', live: 'Searching the web', icon: 'web' };
      }
      case 'WebFetch': {
        const url = text('url');
        return { done: 'Fetched', live: 'Fetching', target: StepLabels.hostOf(url) || 'URL', targetTitle: url, icon: 'web' };
      }
      case 'ToolSearch': {
        const query = text('query');
        const names = StepLabels.toolsToLoad(query);
        return names.length > 0
          ? { done: 'Loaded tools', live: 'Loading tools', target: names.join(', '), icon: 'tool' }
          : { done: 'Searched tools', live: 'Searching tools', target: query, icon: 'tool' };
      }
      case 'TodoWrite':
        return { done: 'Updated plan', live: 'Updating plan', icon: 'plan' };
      case 'Agent':
      case 'Task': {
        const description = text('description');
        return description ? { done: description, live: description, icon: 'tool' } : { done: 'Ran a subagent', live: 'Running a subagent', icon: 'tool' };
      }
      default:
        return undefined;
    }
  }

  // A tool's name and the server it comes from, for one stepLabel doesn't know: an MCP
  // server's tools are named mcp__<server>__<tool>.
  static toolName(step: ToolStep): { tool: string; server?: string } {
    const match = /^mcp__(.+?)__(.+)$/.exec(step.tool ?? '');
    return match ? { tool: match[2], server: match[1] } : { tool: step.tool ?? 'Tool' };
  }

  // A step still under way.
  static stepInProgress(step: ToolStep) {
    return step.status === 'running';
  }

  // The form of a step's label to show: live while it runs, and also when it failed or
  // was stopped and its past tense would claim the result ("Editing a.ts  failed"); done
  // otherwise.
  static stepVerb(step: ToolStep, label: StepLabel) {
    if (StepLabels.stepInProgress(step)) return label.live;
    const unfinished = step.status === 'failed' || step.status === 'stopped';
    return unfinished && label.live !== label.done && !StepLabels.pastTenseHoldsOnFailure(label) ? label.live : label.done;
  }

  // What the live row says a step is doing, in the words of its own row: "Reading a.ts"
  // while it runs, and "Read a.ts" for the moment a finished one stays on the row. A file
  // Claude changes is named by its path from the folder Claude works in (cwd), as its
  // own row names it ("Editing src\a.ts").
  static liveStepText(step: ToolStep, cwd: string | undefined) {
    const label = StepLabels.stepLabel(step);
    if (!label) return StepLabels.toolName(step).tool;
    const verb = StepLabels.stepVerb(step, label);
    const target = step.kind === 'write' ? StepLabels.writePath(step, cwd) : label.target;
    return target ? `${verb} ${target}` : verb;
  }

  // A command that exited non-zero, which isn't a failure as such: a search that finds
  // nothing exits 1.
  static exitedNonZero(step: ToolStep) {
    return step.kind === 'command' && step.status === 'failed' && step.exitCode !== undefined && step.exitCode !== 0;
  }

  // A call that really failed, as opposed to a command that exited non-zero. These stay
  // in view when the steps around them fold.
  static isFailedCall(step: Step) {
    return step.type === 'tool' && step.status === 'failed' && !StepLabels.exitedNonZero(step);
  }

  // The site a web address (url) is on, such as example.com, or undefined when it isn't
  // one.
  private static hostOf(url: string | undefined) {
    try {
      return url && new URL(url).host;
    } catch {
      return undefined;
    }
  }

  // The tools a ToolSearch call loads by name (query, as select:Read,Edit), or none when
  // it searches for them instead.
  private static toolsToLoad(query: string | undefined) {
    if (!query || !/^select:/i.test(query)) return [];
    return query
      .slice('select:'.length)
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
  }

  private static fileTarget(path: string | undefined): Pick<StepLabel, 'target' | 'targetTitle'> {
    if (!path) return {};
    const base = StepLabels.fileBasename(path);
    return base === path ? { target: base } : { target: base, targetTitle: path };
  }

  // Whether a step's past tense only says it was tried ("Ran", "Read a.ts"), which stays
  // true when it fails. "Edited a.ts" doesn't: beside "failed" it claims what didn't
  // happen.
  private static pastTenseHoldsOnFailure(label: StepLabel) {
    return /^(?:Ran|Read|Viewed|Checked(?! out)|Listed|Searched|Found|Fetched|Waited|Called)\b/.test(label.done);
  }
}
