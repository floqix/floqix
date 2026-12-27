import { HostLookup } from './hostLookup.ts';

// The host is reachable, which the address shows after a green check.
export class HostFound extends HostLookup {
  isFound() {
    return true;
  }

  words() {
    return 'Found';
  }
}
