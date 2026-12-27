// What one health check on a host found, as its host server says it (HealthCheckResult in
// app/host/src/): which check it is (check), that all is well, or what's wrong (problem), and
// why, in words. The checks, with the problems each can find: claude-code (not-installed or
// not-working), sign-in (signed-out), api (no-connection, see ApiCheckResult), disk
// (low-space, low-inodes or not-working, see DiskCheckResult), memory (low-memory, see
// MemoryCheckResult) and process (not-exiting or not-working). A newer host server may run a
// check, or find a problem, that isn't here.
export interface HealthCheckResult {
  check: string;
  problem?: string;
  why?: string;
}
