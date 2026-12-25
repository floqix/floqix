// Waits until the host accepts connections on its port, saying what's wrong in the
// meantime. A hostname that can't be resolved won't change by waiting.
import { SetupFailure } from '../../../setupFailure.main.ts';
import type { PortAnswer } from '../../../../../../lib/portProbe.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import type { SetupProgress } from '../../setupProgress.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { SetupStepOutput } from '../setupStepOutput.main.ts';
import { ReachStepInput } from './reachStepInput.main.ts';

export class ReachStepHandler extends SetupStepHandler {
  // How long it waits before it tries the host's port again, in ms.
  private static readonly PROBE_MS = 2000;

  private readonly connection: SetupConnection;
  private readonly progress: SetupProgress;

  constructor(connection: SetupConnection, progress: SetupProgress) {
    super();
    this.connection = connection;
    this.progress = progress;
  }

  isMatch(given: SetupStepInput) {
    return given.id === 'reach';
  }

  async handle(given: SetupStepInput) {
    const input = new ReachStepInput(given);
    this.progress.note(`Connecting to ${input.address} on port ${input.port}`);
    for (;;) {
      const result = await this.connection.probe();
      if (result === 'open') return new SetupStepOutput('done');
      if (result === 'unresolved') throw new SetupFailure(ReachStepHandler.unreached(result, input));
      this.progress.waitFor(ReachStepHandler.unreached(result, input));
      await this.connection.wait(ReachStepHandler.PROBE_MS);
    }
  }

  // Why the app can't reach the host, by what its probe found, and what to check.
  private static unreached(result: Exclude<PortAnswer, 'open'>, { address, port }: ReachStepInput) {
    if (result === 'unresolved') return `Couldn't resolve the hostname ${address}. Check the address.`;
    if (result === 'port-closed') return `${address} refused the connection on port ${port}. Check that its SSH server is running and listens on that port.`;
    return `${address} didn't respond on port ${port}. Check that the host is on, and that no firewall blocks the port.`;
  }
}
