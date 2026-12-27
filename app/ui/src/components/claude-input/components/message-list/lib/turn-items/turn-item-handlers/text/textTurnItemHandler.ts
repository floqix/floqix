// A stretch of text Claude wrote, or a summary of its thinking.
import type { WrittenStep } from '@/lib/bridge';
import { StepKinds } from '@/lib/stepKinds';
import { TextTurnItem } from '../../textTurnItem';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class TextTurnItemHandler extends TurnItemHandler<WrittenStep> {
  isMatch(given: TurnItemInput): given is TurnItemInput<WrittenStep> {
    return !given.step.parent && StepKinds.isWritten(given.step);
  }

  handle(given: TurnItemInput<WrittenStep>) {
    return new TurnItemOutput(new TextTurnItem(given.step));
  }
}
