import { HostLookup } from './hostLookup.ts';

// The app is still looking for the host, which the address shows with a spinner.
export class StillLooking extends HostLookup {
  words() {
    return 'Looking for it';
  }
}
