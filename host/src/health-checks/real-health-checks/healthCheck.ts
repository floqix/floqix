// One of the health checks (see RealHealthChecks): it tries one thing that a session needs, and
// says what's wrong with it.
import type { HealthProblem } from '../../interfaces/HealthProblem.ts';
import type { HealthCheckName } from '../../protocol.ts';

export abstract class HealthCheck {
  protected abstract readonly name: HealthCheckName;

  // Tries what it checks: resolves when that works, and rejects with why when it doesn't.
  protected abstract run(): Promise<void>;

  // Runs it, and resolves with the problem it found, if any.
  async problems(): Promise<HealthProblem[]> {
    try {
      await this.run();
      return [];
    } catch (error) {
      return [HealthCheck.problemOf(this.name, error)];
    }
  }

  // The problem that error, which check failed with, comes to.
  static problemOf(check: HealthCheckName, error: unknown): HealthProblem {
    return { check, why: error instanceof Error ? error.message : String(error) };
  }
}
