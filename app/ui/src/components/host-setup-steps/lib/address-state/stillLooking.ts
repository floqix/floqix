import { AddressState } from './addressState.ts';

// The app is still looking for the host, which the address shows with a spinner.
export class StillLooking extends AddressState {
  words() {
    return 'Looking for it';
  }
}
