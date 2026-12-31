import { AddressState } from './addressState.ts';

// The host is reachable, which the address shows after a green check.
export class HostFound extends AddressState {
  isFound() {
    return true;
  }

  words() {
    return 'Found';
  }
}
