// A command Claude ran in the background, on its own, which stays in view, as it runs on
// after the turn as a subagent does.
import type { BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import { TurnItem } from './turnItem';

export class BackgroundCommandTurnItem extends TurnItem {
  readonly step: BackgroundCommandCall;

  constructor(step: BackgroundCommandCall) {
    super(step.id);
    this.step = step;
  }

  staysInView() {
    return true;
  }
}
