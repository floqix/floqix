import { OutsideEvent } from './outsideEvent.ts';

// The app's container starting, once its image has come.
export class Started extends OutsideEvent {
  readonly name = 'started';
}
