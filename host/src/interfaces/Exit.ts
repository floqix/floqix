// How a process ended: its exit code, or the signal that ended it. lost is set when the
// server stopped without seeing it end, as when the container was killed, which ends
// every process in it.
export interface Exit {
  code: number | null;
  signal: string | null;
  lost?: true;
}
