// Partly adapted from the reference design's grouping of a turn's tool calls into runs,
// and which of them stay in view once it's done (TurnItems.of and TurnItems.staysInView
// below); see THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps
// this app keeps (see src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts); and, as the
// Claude Code extension for VS Code shows them, as the user asked, a file Claude changes
// kept out of the runs, on its own with its diff, and so is each subagent, with the steps
// it takes, both staying in view once the turn is done, as does each command Claude runs
// in the background.
import type { Step, ToolStep } from '@/lib/bridge';
import { TurnItemHandlers } from './turn-item-handlers/turnItemHandlers';
import { TurnItemInput } from './turn-item-handlers/turnItemInput';
import type { TurnItem } from './turnItem';

// A stretch of text Claude wrote, or a summary of its thinking: a step that isn't a
// tool call.
export type TextOrThinking = Exclude<Step, ToolStep>;

export class TurnItems {
  // A turn's steps as the chat draws them, in order: back-to-back tool calls as one run
  // (RunTurnItem); on its own each file Claude changed (WriteTurnItem), each call that asked
  // you questions (QuestionTurnItem), each command it ran in the background
  // (BackgroundCommandTurnItem), and each stretch of text Claude wrote or thinking summary
  // (TextTurnItem); and each subagent, its call with the steps it took (those whose parent
  // is the call; AgentTurnItem).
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
    return item.staysInView();
  }
}
