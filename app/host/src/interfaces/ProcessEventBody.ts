// What a process did (see ProcessEvent), each kind with what's its own: wrote to stdout or to
// stderr (OutputEventBody); couldn't start, or couldn't be sent a signal (ErrorEventBody);
// opened a page in a browser, which the app asked to do for it (LinkEventBody, see start in
// Requests); or ended (ExitEventBody), which is always its last event. A newer server may send
// other kinds. Its kind is its type: stdout, stderr, error, link or exit, which Protocol tells
// apart (see Protocol.isOutput).
export interface ProcessEventBody {
  type: string;
}
