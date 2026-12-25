// The base class of what makes one kind of step (Taken) an item of its turn, or part of one
// (see TurnItemHandlers).
import type { Step } from '@/lib/bridge';
import type { TurnItemInput } from './turnItemInput';
import type { TurnItemOutput } from './turnItemOutput';

export abstract class TurnItemHandler<Taken extends Step = Step> {
  // Whether given is this kind of step. One that a subagent took is only ever SubagentStepTurnItemHandler's.
  abstract isMatch(given: TurnItemInput): given is TurnItemInput<Taken>;

  // Takes the step in, once isMatch has said that given is of this kind.
  abstract handle(given: TurnItemInput<Taken>): TurnItemOutput;
}
