// A call that asked you questions, on its own.
import type { ToolStep } from '@/lib/bridge';
import { QuestionTurnItem } from '../../questionTurnItem';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class QuestionTurnItemHandler extends TurnItemHandler<ToolStep> {
  isMatch(given: TurnItemInput): given is TurnItemInput<ToolStep> {
    return !given.step.parent && given.step.type === 'tool' && given.step.kind === 'question';
  }

  handle(given: TurnItemInput<ToolStep>) {
    return new TurnItemOutput(new QuestionTurnItem(given.step));
  }
}
