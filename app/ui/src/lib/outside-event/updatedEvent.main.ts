import { OutsideEvent } from './outsideEvent.main.ts';

// A host server that updates itself installing its latest version (see OutsideEvent).
export class UpdatedEvent extends OutsideEvent {
  readonly name = 'updated';
}
