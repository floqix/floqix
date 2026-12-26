// The health checks, each tried on this host: the machine's (see MachineChecks) and claude's
// (see ClaudeCheck), at the same time.
import type { ClaudeProgram } from '../../interfaces/ClaudeProgram.ts';
import { RealClaudeCli } from '../../claude-cli/realClaudeCli.ts';
import { HealthChecks } from '../healthChecks.ts';
import { AuthStatus } from './authStatus.ts';
import { ClaudeCheck } from './claudeCheck.ts';
import { MachineChecks } from './machineChecks.ts';
import type { RealHealthChecksOptions } from './RealHealthChecksOptions.ts';

export class RealHealthChecks extends HealthChecks {
  private readonly machine: MachineChecks;
  private readonly authStatus: AuthStatus;

  constructor({ dataDir, memory, claude = new RealClaudeCli() }: RealHealthChecksOptions) {
    super();
    this.machine = new MachineChecks(dataDir, memory);
    this.authStatus = new AuthStatus(claude);
  }

  async problems(claude?: ClaudeProgram) {
    const found = await Promise.all([this.machine.problems(), new ClaudeCheck(this.authStatus, claude).problems()]);
    return found.flat();
  }
}
