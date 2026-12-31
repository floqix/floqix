import { OutsideEvent } from './outsideEvent.main.ts';

// The container starting on the local machine (see OutsideEvent).
export class StartedEvent extends OutsideEvent {
  readonly name = 'started';
}
