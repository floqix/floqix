// A message you sent in a demo's session (prompt), with when you sent it (at) and when
// Claude began on it (startedAt), once it has; whether you've allowed what it asked along
// the way (allowed); and how it ended, with Claude's answer (reply), or as you stopped it
// (stopped).
export interface DemoTurn {
  id: string;
  prompt: string;
  at: number;
  startedAt?: number;
  allowed: boolean;
  reply?: string;
  stopped: boolean;
}
