// A turn of a session on a demo's host: what you sent (prompt), what Claude answers once it's
// done (reply), and where it has got to (state). begun says whether Claude had started on it:
// a message it never started on can go again as it was, while a turn it was cut off in it can
// only be asked to go on with. resent is set once the message has gone again by itself, and why
// says what stopped the turn.
export interface DemoTurn {
  prompt: string;
  reply: string;
  state: 'working' | 'stopped' | 'done';
  begun: boolean;
  resent: boolean;
  why?: 'sign-in' | 'cut-off';
  startedAt: number;
}
