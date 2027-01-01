import { AddressState } from './addressState.ts';

// Nothing has answered at the host's address yet.
export class NoAnswerYet extends AddressState {
  words() {
    return 'No answer yet';
  }
}
