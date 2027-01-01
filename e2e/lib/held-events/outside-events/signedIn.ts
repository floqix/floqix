import { OutsideEvent } from './outsideEvent.ts';

// You signing in on Claude's page.
export class SignedIn extends OutsideEvent {
  readonly name = 'signed-in';
}
