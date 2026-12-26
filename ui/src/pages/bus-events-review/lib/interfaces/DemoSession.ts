// A session whose events the demos show: the name of the process that its claude runs as, its ID
// as claude gives it, its host, and its title, or what stands in for that where the app has none,
// for a session that was deleted or that another copy of the app started. Only one that the app
// still has can be opened (openable).
export interface DemoSession {
  process: string;
  sessionId: string;
  hostId: number;
  title: string;
  openable: boolean;
}
