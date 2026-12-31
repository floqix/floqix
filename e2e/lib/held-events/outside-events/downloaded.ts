import { OutsideEvent } from './outsideEvent.ts';

// The container's download coming.
export class Downloaded extends OutsideEvent {
  readonly name = 'downloaded';
}
