import { OutsideEvent } from './outsideEvent.ts';

// Claude Code being installed.
export class Installed extends OutsideEvent {
  readonly name = 'installed';
}
