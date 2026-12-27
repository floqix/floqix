import { HostLookup } from './hostLookup.ts';

// The host's hostname doesn't resolve.
export class HostnameUnresolved extends HostLookup {
  words() {
    return 'Not found';
  }
}
