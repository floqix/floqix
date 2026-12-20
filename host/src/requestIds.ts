// The ids that a connection to the host server gives the requests it sends, so it can tell
// which answer is whose, for the connections that the server's tests and the image's check
// (scripts/check.ts) make as the app does: each new, from 1. It keeps the last it gave,
// so what sends the requests needn't count them.
export class RequestIds {
  private last = 0;

  // An id that no request before has had.
  newId() {
    this.last += 1;
    return this.last;
  }
}
