// The kinds of steps a turn has, each made an item of the turn by a handler of its own (see
// TurnItems.of). Partly adapted, with the handlers, from the reference design's grouping of a
// turn's tool calls into runs; see THIRD_PARTY_NOTICES.md, and turnItems.ts for what's modified.
import { AgentTurnItemHandler } from './agent/agentTurnItemHandler';
import { BackgroundCommandTurnItemHandler } from './background-command/backgroundCommandTurnItemHandler';
import { QuestionTurnItemHandler } from './question/questionTurnItemHandler';
import { RunTurnItemHandler } from './run/runTurnItemHandler';
import { SubagentStepTurnItemHandler } from './subagent-step/subagentStepTurnItemHandler';
import { TextTurnItemHandler } from './text/textTurnItemHandler';
import type { TurnItemHandler } from './turnItemHandler';
import type { TurnItemInput } from './turnItemInput';
import { TurnItemOutput } from './turnItemOutput';
import { WriteTurnItemHandler } from './write/writeTurnItemHandler';

export class TurnItemHandlers {
  private static readonly HANDLERS: TurnItemHandler[] = [
    new SubagentStepTurnItemHandler(),
    new AgentTurnItemHandler(),
    new BackgroundCommandTurnItemHandler(),
    new QuestionTurnItemHandler(),
    new WriteTurnItemHandler(),
    new RunTurnItemHandler(),
    new TextTurnItemHandler(),
  ];

  // Has the handler of the step's kind take it in.
  static handle(given: TurnItemInput): TurnItemOutput {
    for (const handler of TurnItemHandlers.HANDLERS) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    return new TurnItemOutput();
  }
}
