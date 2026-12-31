// How host-server authorize ended: its exit code, which Docker may not give, what it printed, and
// when it failed, why.
export interface AuthorizeResult {
  exitCode?: number;
  stdout: string;
  why: string;
}
