// Where the IDs that a connection to the host server gives its requests come from, so it
// can tell which answer is whose, for the connections that the server's tests and the
// image's check (scripts/container/check.ts) make as the app does: numbers handed out one
// after another, from 1, none of them twice. It keeps the last it handed out, so what sends
// the requests needn't count them. The app has an IdSource of its own
// (app/ui/src/lib/idSource.ts), as the host's code can't import the app's.
export class IdSource {
  private last = 0;

  // An id that hasn't been handed out before.
  newId() {
    this.last += 1;
    return this.last;
  }
}
