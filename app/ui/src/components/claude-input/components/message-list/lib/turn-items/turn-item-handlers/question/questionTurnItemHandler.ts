// A call that asked you questions, on its own.
import type { ToolStep } from '@/lib/bridge';
import { StepKinds } from '@/lib/stepKinds';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class QuestionTurnItemHandler extends TurnItemHandler<ToolStep> {
  isMatch(given: TurnItemInput): given is TurnItemInput<ToolStep> {
    return !given.step.parent && StepKinds.isTool(given.step) && given.step.kind === 'question';
  }

  handle(given: TurnItemInput<ToolStep>) {
    const { step } = given;
    return new TurnItemOutput({ kind: 'question', key: step.id, step });
  }
}
