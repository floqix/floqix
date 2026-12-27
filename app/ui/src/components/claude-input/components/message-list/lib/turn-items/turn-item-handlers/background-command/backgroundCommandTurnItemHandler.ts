// A command that Claude ran in the background, on its own.
import { BackgroundCommands, type BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import { BackgroundCommandTurnItem } from '../../backgroundCommandTurnItem';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class BackgroundCommandTurnItemHandler extends TurnItemHandler<BackgroundCommandCall> {
  isMatch(given: TurnItemInput): given is TurnItemInput<BackgroundCommandCall> {
    return !given.step.parent && BackgroundCommands.isBackgroundCommandCall(given.step);
  }

  handle(given: TurnItemInput<BackgroundCommandCall>) {
    return new TurnItemOutput(new BackgroundCommandTurnItem(given.step));
  }
}
