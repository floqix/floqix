// The health checks, each tried on this host: the machine's (see MachineChecks) and claude's
// (see ClaudeCheck), at the same time.
import { ClaudeCliProvider } from '../../claude-cli/claudeCliProvider.ts';
import type { ClaudeProgram } from '../../../protocol/interfaces/ClaudeProgram.ts';
import { HealthChecks } from '../healthChecks.ts';
import { AuthStatus } from './authStatus.ts';
import { ClaudeCheck } from './claude-check/claudeCheck.ts';
import { MachineChecks } from './machine-checks/machineChecks.ts';
import type { RealHealthChecksOptions } from './RealHealthChecksOptions.ts';

export class RealHealthChecks extends HealthChecks {
  private readonly machine: MachineChecks;
  private readonly authStatus: AuthStatus;

  constructor({ dataDir, memory, claude = ClaudeCliProvider.get() }: RealHealthChecksOptions) {
    super();
    this.machine = new MachineChecks(memory, dataDir);
    this.authStatus = new AuthStatus(claude);
  }

  async run(claude?: ClaudeProgram) {
    const found = await Promise.all([this.machine.run(), new ClaudeCheck(this.authStatus, claude).run()]);
    return found.flat();
  }
}
