import { HostLookup } from './hostLookup.ts';

// Nothing has answered at the host's address yet.
export class NoAnswerYet extends HostLookup {
  words() {
    return 'No answer yet';
  }
}
