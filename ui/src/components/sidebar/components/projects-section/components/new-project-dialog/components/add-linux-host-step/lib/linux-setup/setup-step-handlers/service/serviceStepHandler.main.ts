// Has the user's systemd run the host server, and waits until it responds. One that's
// running already stays as it is, unless it started before its files were installed, when
// it restarts with them, except while a claude runs on it, which the restart would stop.
import type { HostFiles } from '../../../../../../../../../../../../lib/hostFiles.main.ts';
import { SetupFailure } from '../../../setupFailure.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { ServiceStepInput } from './serviceStepInput.main.ts';
import { ServiceStepOutput } from './serviceStepOutput.main.ts';

export class ServiceStepHandler extends SetupStepHandler {
  // How long it waits before it asks again whether the host server has started, in ms.
  private static readonly SERVER_MS = 1000;

  // How long the host server has to start, in ms: longer than the user's shell has to print
  // its environment, which the server waits for first (see LoginEnvironment in host/src/).
  private static readonly START_MS = 30_000;

  private readonly connection: SetupConnection;
  private readonly files: HostFiles;

  constructor(connection: SetupConnection, files: HostFiles) {
    super();
    this.connection = connection;
    this.files = files;
  }

  isMatch(given: SetupStepInput) {
    return given.id === 'service';
  }

  async handle(given: SetupStepInput) {
    const input = new ServiceStepInput(given);
    const claudes = await this.connection.runningClaudes();
    const restarts = claudes === null || (input.serverIsOutdated && claudes === 0);
    const deadline = Date.now() + ServiceStepHandler.START_MS;
    await this.connection.runScript(this.files.script('service', { action: restarts ? 'restart' : 'start' }));
    if (restarts) await this.waitForServer(input.address, deadline);
    return new ServiceStepOutput(input.reach, input.user);
  }

  // Resolves once the host server at address responds, or once it hasn't by deadline, fails
  // with the end of its log.
  private async waitForServer(address: string, deadline: number) {
    while ((await this.connection.runningClaudes()) === null) {
      if (Date.now() >= deadline) {
        await this.connection.runScript(this.files.script('log'));
        throw new SetupFailure(`The host server started on ${address}, but doesn't respond.`);
      }
      await this.connection.wait(ServiceStepHandler.SERVER_MS);
    }
  }
}
