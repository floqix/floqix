import { OutsideEvent } from './outsideEvent.main.ts';

// You signing in on Claude's page (see OutsideEvent).
export class SignedInEvent extends OutsideEvent {
  readonly name = 'signed-in';
}
