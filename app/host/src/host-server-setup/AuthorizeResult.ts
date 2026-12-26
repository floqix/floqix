// How host-server authorize ended: its exit code, null when Docker gave none, what it printed, and when it failed, why.
export interface AuthorizeResult {
  exitCode: number | null;
  stdout: string;
  why: string;
}
