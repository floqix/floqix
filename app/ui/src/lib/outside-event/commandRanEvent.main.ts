import { OutsideEvent } from './outsideEvent.main.ts';

// The app's command running on a remote host, which sets the host server up there (see OutsideEvent).
export class CommandRanEvent extends OutsideEvent {
  readonly name = 'command-ran';
}
