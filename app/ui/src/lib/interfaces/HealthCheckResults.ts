import type { ApiCheckResult } from './ApiCheckResult.ts';
import type { ClaudeCodeCheckResult } from './ClaudeCodeCheckResult.ts';
import type { DiskCheckResult } from './DiskCheckResult.ts';
import type { MemoryCheckResult } from './MemoryCheckResult.ts';
import type { ProcessCheckResult } from './ProcessCheckResult.ts';
import type { SignInCheckResult } from './SignInCheckResult.ts';

// Each health check's result on a host, by the name its host server gives the check (see
// HealthCheckResult), so that code can ask for one check's result by its name and get that
// check's type.
export interface HealthCheckResults {
  'claude-code': ClaudeCodeCheckResult;
  'sign-in': SignInCheckResult;
  api: ApiCheckResult;
  disk: DiskCheckResult;
  memory: MemoryCheckResult;
  process: ProcessCheckResult;
}
