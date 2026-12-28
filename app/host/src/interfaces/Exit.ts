// How a process ended: its exit code, or the signal that ended it, as Node gives one or the
// other, and neither when it couldn't start. lost is set when it ended because the server
// stopped, as the container does or the host reboots: the server ended it then, or was killed
// with it, and so never saw how it ended. An exit event has null for a missing code or signal
// as the server keeps and sends it (see ProcessFiles.withNulls), but a 1.9.0 server leaves it
// out.
export interface Exit {
  code?: number;
  signal?: string;
  lost?: true;
}
