// What one health check found (check): that all is well, or what's wrong (problem), and why, in
// words that go to the server's log too, and are all that not-working says. What a health report
// calls claude (see HealthReport) is three checks here: that Claude Code is installed and answers
// (claude-code, with problem not-installed or not-working), that it's signed in (sign-in,
// signed-out), and that the host can connect to the server it uses (api, no-connection, see
// ApiCheckResult). The others are disk (low-space, low-inodes or not-working, see
// DiskCheckResult), memory (low-memory, see MemoryCheckResult) and process (not-exiting or
// not-working). A newer server may check more, and find other problems.
export interface HealthCheckResult {
  check: string;
  problem?: string;
  why?: string;
}
