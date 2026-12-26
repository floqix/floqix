// The health checks: whether what a session needs of this host works. HostHealth runs them, over
// and over: RealHealthChecks, which tries each thing here, or MockHealthChecks, for the tests.
import type { ClaudeProgram } from '../interfaces/ClaudeProgram.ts';
import type { HealthProblem } from '../interfaces/HealthProblem.ts';

export abstract class HealthChecks {
  // Runs every check once, and resolves with the problems they found, none when all is well. It
  // never rejects: whatever goes wrong in a check is a problem that it found. On the local
  // machine, the app gives the claude to check (claude), as it does with each it has the server
  // start.
  abstract problems(claude?: ClaudeProgram): Promise<HealthProblem[]>;
}
