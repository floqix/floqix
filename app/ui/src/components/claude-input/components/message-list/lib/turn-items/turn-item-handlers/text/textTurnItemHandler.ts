// A stretch of text Claude wrote, or a summary of its thinking.
import type { TextOrThinking } from '@/components/claude-input/components/message-list/lib/turn-items/turnItems';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class TextTurnItemHandler extends TurnItemHandler<TextOrThinking> {
  isMatch(given: TurnItemInput): given is TurnItemInput<TextOrThinking> {
    return !given.step.parent && given.step.type !== 'tool';
  }

  handle(given: TurnItemInput<TextOrThinking>) {
    const { step } = given;
    return new TurnItemOutput({ kind: step.type, key: step.id, step });
  }
}
