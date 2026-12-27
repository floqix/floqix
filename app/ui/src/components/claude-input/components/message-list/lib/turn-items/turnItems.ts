// Partly adapted from the reference design's grouping of a turn's tool calls into runs,
// and which of them stay in view once it's done (TurnItems.of and TurnItems.staysInView
// below); see THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps
// this app keeps (see src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts); and, as the
// Claude Code extension for VS Code shows them, as the user asked, a file Claude changes
// kept out of the runs, on its own with its diff, and so is each subagent, with the steps
// it takes, both staying in view once the turn is done, as does each command Claude runs
// in the background.
import type { BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import type { Step, TextStep, ThinkingStep, ToolStep } from '@/lib/bridge';
import { StepLabels } from '../step-labels/stepLabels';
import type { AgentItem } from './AgentItem';
import { TurnItemHandlers } from './turn-item-handlers/turnItemHandlers';
import { TurnItemInput } from './turn-item-handlers/turnItemInput';

// A stretch of text Claude wrote, or a summary of its thinking: a step that isn't a
// tool call.
export type TextOrThinking = TextStep | ThinkingStep;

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
    for (const step of steps) {
      const { item } = TurnItemHandlers.handle(new TurnItemInput(step, items));
      if (item) items.push(item);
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
