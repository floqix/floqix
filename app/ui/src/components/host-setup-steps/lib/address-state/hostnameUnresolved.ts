import { AddressState } from './addressState.ts';

// The host's hostname doesn't resolve.
export class HostnameUnresolved extends AddressState {
  words() {
    return 'Not found';
  }
}
