import type { HealthCheckName } from '../protocol.ts';

// The name that every app knows each health check by (see HealthCheckName), for each check that
// a HealthCheckResult can be of.
export interface HealthCheckNames {
  'claude-code': HealthCheckName;
  'sign-in': HealthCheckName;
  api: HealthCheckName;
  disk: HealthCheckName;
  memory: HealthCheckName;
  process: HealthCheckName;
}
