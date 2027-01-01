import { OutsideEvent } from './outsideEvent.ts';

// A host server installing its latest version.
export class Updated extends OutsideEvent {
  readonly name = 'updated';
}
