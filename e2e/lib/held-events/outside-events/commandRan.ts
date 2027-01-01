import { OutsideEvent } from './outsideEvent.ts';

// The app's command running on a remote host.
export class CommandRan extends OutsideEvent {
  readonly name = 'command-ran';
}
