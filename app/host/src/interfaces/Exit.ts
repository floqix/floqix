// How a process ended: its exit code, or the signal that ended it. lost is set when it ended
// because the server stopped, as the container does or the host reboots: the server ended it
// then, or was killed with it, and so never saw how it ended.
export interface Exit {
  code: number | null;
  signal: string | null;
  lost?: true;
}
