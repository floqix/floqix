// The health checks: whether what a session needs of this host works. HostHealth runs them, over
// and over: RealHealthChecks, which tries each thing here, or MockHealthChecks, for the tests.
// HealthChecksProvider says which of the two it gets.
import type { ClaudeProgram } from '../../protocol/interfaces/ClaudeProgram.ts';
import type { HealthCheckResult } from '../../protocol/interfaces/HealthCheckResult.ts';

export abstract class HealthChecks {
  // Runs every check once, and resolves with what each found. It never rejects: whatever goes
  // wrong in a check is a problem that it found. One that can't be tried until another passes,
  // such as claude's sign-in while there's no claude, has no result then. On the local machine,
  // the app gives the claude to check (claude), as it does with each it has the server start.
  abstract run(claude?: ClaudeProgram): Promise<HealthCheckResult[]>;
}
