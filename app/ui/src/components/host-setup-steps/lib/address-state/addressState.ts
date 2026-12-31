// What the app has found of the host being set up, as its address says at its end (see
// WaitingWords.addressState): nothing yet, as it's still looking (StillLooking); that it's
// reachable (HostFound); no answer (NoAnswerYet); or a hostname that doesn't resolve
// (HostnameUnresolved). Each is a class that extends this one.
export abstract class AddressState {
  // Whether the host is reachable, which ticks off the step of its address.
  isFound() {
    return false;
  }

  // What the address says of it at its end.
  abstract words(): string;
}
