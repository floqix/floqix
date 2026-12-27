import type { HealthCheckFinding } from './HealthCheckFinding.ts';

// What the health check of Claude's sign-in on a host found (see HealthCheckResult): that
// Claude is signed in, or signed out (problem).
export interface SignInCheckResult extends HealthCheckFinding {
  check: 'sign-in';
  problem?: 'signed-out';
}
