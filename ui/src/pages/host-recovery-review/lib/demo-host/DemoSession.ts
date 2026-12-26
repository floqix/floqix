// A session on a demo's container or SSH host (see DemoSessionList): what Claude is doing in it
// (state), and whether it had started on your last message (begun). A message it never started
// on can go again as it was, but in a turn it was cut off in, Claude can only be asked to go on.
export interface DemoSession {
  id: number;
  title: string;
  state: 'working' | 'stopped' | 'unread' | 'read';
  begun: boolean;
}
