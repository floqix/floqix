// A file that Claude changed, on its own.
import type { ToolStep } from '@/lib/bridge';
import { WriteTurnItem } from '../../writeTurnItem';
import { StepKinds } from '@/lib/stepKinds';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class WriteTurnItemHandler extends TurnItemHandler<ToolStep> {
  isMatch(given: TurnItemInput): given is TurnItemInput<ToolStep> {
    return !given.step.parent && StepKinds.isTool(given.step) && given.step.kind === 'write';
  }

  handle(given: TurnItemInput<ToolStep>) {
    return new TurnItemOutput(new WriteTurnItem(given.step));
  }
}
