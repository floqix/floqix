// A session whose events the demos show, by what those hold of it: the name of the process that its
// claude runs as, and its ID as claude gives it.
export interface DemoSession {
  process: string;
  sessionId: string;
}
