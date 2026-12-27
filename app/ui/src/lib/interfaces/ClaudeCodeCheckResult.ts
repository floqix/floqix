import type { HealthCheckFinding } from './HealthCheckFinding.ts';

// What the health check of Claude Code on a host found (see HealthCheckResult): that it's
// there and works, or that it isn't installed or doesn't work (problem).
export interface ClaudeCodeCheckResult extends HealthCheckFinding {
  check: 'claude-code';
  problem?: 'not-installed' | 'not-working';
}
