// How the chat names the steps Claude takes on the way to an answer (see
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts for what a step is): what each tool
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
import type { Step, ToolStep } from '../../../../../../lib/bridge.ts';
import { StepKinds } from '../../../../../../lib/stepKinds.ts';
import { FilePaths } from '../filePaths.ts';
import type { StepLabel } from './step-label-handlers/stepLabel.ts';
import { StepLabelHandlers } from './step-label-handlers/stepLabelHandlers.ts';
import { StepLabelInput } from './step-label-handlers/stepLabelInput.ts';

export class StepLabels {
  // The path a file Claude changes (step, a write) is named by: from the folder Claude
  // works in (cwd), as pathInFolder gives it.
  static writePath(step: ToolStep, cwd?: string) {
    const called = step.input?.file_path;
    return FilePaths.pathInFolder(step.file?.path ?? (typeof called === 'string' ? called : ''), cwd);
  }

  // A tool call's name for one of Claude Code's own tools (see StepLabel). Undefined for a
  // tool this doesn't know, such as one an MCP server gives Claude: its row names it by its
  // name (see toolName).
  static stepLabel(step: ToolStep): StepLabel | undefined {
    return StepLabelHandlers.handle(new StepLabelInput(step));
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
  static liveStepText(step: ToolStep, cwd?: string) {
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
    return StepKinds.isTool(step) && step.status === 'failed' && !StepLabels.exitedNonZero(step);
  }

  // Whether a step's past tense only says it was tried ("Ran", "Read a.ts"), which stays
  // true when it fails. "Edited a.ts" doesn't: beside "failed" it claims what didn't
  // happen.
  private static pastTenseHoldsOnFailure(label: StepLabel) {
    return /^(?:Ran|Read|Viewed|Checked(?! out)|Listed|Searched|Found|Fetched|Waited|Called)\b/.test(label.done);
  }
}
