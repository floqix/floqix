// How a process ended: its exit code, or the signal that ended it, as Node gives one or the
// other, and neither when it couldn't start. lost is set when it ended because the server
// stopped, as the container does or the host reboots: the server ended it then, or was killed
// with it, and so never saw how it ended. A server from before this said a missing code or
// signal as null, which is still in the events it kept on disk.
export interface Exit {
  code?: number;
  signal?: string;
  lost?: true;
}
