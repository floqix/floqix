// A mock of the health checks for the tests, which tries nothing: each time it's run, it finds
// what the test has it find, once the test lets it.
import type { ClaudeProgram } from '../../protocol/interfaces/ClaudeProgram.ts';
import type { HealthCheckResult } from '../../protocol/interfaces/HealthCheckResult.ts';
import { HealthChecks } from './healthChecks.ts';

export class MockHealthChecks extends HealthChecks {
  // What they find when they run from now on: nothing at all, so nothing wrong either, unless a
  // test sets it.
  found: HealthCheckResult[] = [];
  // What a run that starts from now on waits for before it says what it found, for a test of
  // what comes while the checks run.
  finish: Promise<void> = Promise.resolve();
  // The claude each run so far was given, one for each run.
  readonly claudes: { claude?: ClaudeProgram }[] = [];

  async run(claude?: ClaudeProgram) {
    const { found, finish } = this;
    this.claudes.push({ claude });
    await finish;
    return found;
  }

  // How many times they have run.
  runs() {
    return this.claudes.length;
  }
}
