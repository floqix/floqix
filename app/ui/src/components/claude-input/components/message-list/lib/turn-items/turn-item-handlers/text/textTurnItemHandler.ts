// A stretch of text Claude wrote, or a summary of its thinking.
import type { TextOrThinking } from '@/components/claude-input/components/message-list/lib/turn-items/turnItems';
import { TextTurnItem } from '../../textTurnItem';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class TextTurnItemHandler extends TurnItemHandler<TextOrThinking> {
  isMatch(given: TurnItemInput): given is TurnItemInput<TextOrThinking> {
    return !given.step.parent && given.step.type !== 'tool';
  }

  handle(given: TurnItemInput<TextOrThinking>) {
    return new TurnItemOutput(new TextTurnItem(given.step));
  }
}
