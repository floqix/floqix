import { OutsideEvent } from './outsideEvent.main.ts';

// A host server that has updated itself starting again, as its latest version (see OutsideEvent).
export class RestartedEvent extends OutsideEvent {
  readonly name = 'restarted';
}
