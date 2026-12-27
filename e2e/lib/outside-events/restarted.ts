import { OutsideEvent } from './outsideEvent.ts';

// A host server starting again as the version it installed.
export class Restarted extends OutsideEvent {
  readonly name = 'restarted';
}
