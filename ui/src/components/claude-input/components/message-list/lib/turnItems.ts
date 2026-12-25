// Partly adapted from the reference design's grouping of a turn's tool calls into runs,
// and which of them stay in view once it's done (TurnItems.of and TurnItems.staysInView
// below); see THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps
// this app keeps (see src/components/claude-input/claudeSteps.main.ts); and, as the
// Claude Code extension for VS Code shows them, as the user asked, a file Claude changes
// kept out of the runs, on its own with its diff, and so is each subagent, with the steps
// it takes, both staying in view once the turn is done, as does each command Claude runs
// in the background.
import { BackgroundCommands, type BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import { Subagents } from '@/components/claude-input/subagents';
import type { Step, ToolStep } from '@/lib/bridge';
import { StepLabels } from '../stepLabels';
import type { AgentItem } from './interfaces/AgentItem';

// A stretch of text Claude wrote, or a summary of its thinking: a step that isn't a
// tool call.
export type TextOrThinking = Exclude<Step, ToolStep>;

// What TurnItems.of makes of a turn's steps.
export type TurnItem =
  | { kind: 'run'; key: string; steps: ToolStep[] }
  | { kind: 'write'; key: string; step: ToolStep }
  | { kind: 'question'; key: string; step: ToolStep }
  | { kind: 'background-command'; key: string; step: BackgroundCommandCall }
  | { kind: 'text' | 'thinking'; key: string; step: TextOrThinking }
  | AgentItem;

export class TurnItems {
  // A turn's steps as the chat draws them, in order: back-to-back tool calls as one run
  // ({ kind: 'run', key, steps }); on its own each file Claude changed ('write'), each call
  // that asked you questions ('question'), each command it ran in the background
  // ('background-command'), each stretch of text Claude wrote ('text') and each thinking
  // summary ('thinking'), as { kind, key, step }; and each subagent, its call with the
  // steps it took (those whose parent is the call), as { kind: 'agent', key, step, steps }.
  // A run keeps its first step's ID as its key, so it stays the same element as more steps
  // join it.
  static of(steps: Step[]) {
    const items: TurnItem[] = [];
    const agents = new Map<string, AgentItem>();
    for (const step of steps) {
      if (step.parent) {
        agents.get(step.parent)?.steps.push(step);
      } else if (Subagents.isAgentCall(step)) {
        const item: AgentItem = { kind: 'agent', key: step.id, step, steps: [] };
        agents.set(step.id, item);
        items.push(item);
      } else if (BackgroundCommands.isBackgroundCommandCall(step)) {
        items.push({ kind: 'background-command', key: step.id, step });
      } else if (step.type === 'tool' && step.kind === 'question') {
        items.push({ kind: 'question', key: step.id, step });
      } else if (step.type === 'tool' && step.kind !== 'write') {
        const last = items.at(-1);
        if (last?.kind === 'run') last.steps.push(step);
        else items.push({ kind: 'run', key: step.id, steps: [step] });
      } else if (step.type === 'tool') {
        items.push({ kind: 'write', key: step.id, step });
      } else {
        items.push({ kind: step.type, key: step.id, step });
      }
    }
    return items;
  }

  // Whether an item stays in view once its turn is done, rather than folding under
  // "Worked for": as the Claude Code extension for VS Code shows them, as the user asked,
  // a file Claude changed, with its diff, and a subagent, with its steps; a command it ran
  // in the background, which runs on after the turn as a subagent does; the questions
  // Claude asked you, with your answers, which Claude went on from; and a run holding a
  // call that failed.
  static staysInView(item: TurnItem) {
    if (item.kind === 'write' || item.kind === 'agent' || item.kind === 'background-command' || item.kind === 'question') return true;
    return item.kind === 'run' && item.steps.some(StepLabels.isFailedCall);
  }
}
