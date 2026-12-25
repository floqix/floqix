// Installs the host server's files.
import type { HostFiles } from '../../../../../../../../../../../../lib/hostFiles.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { SetupStepOutput } from '../setupStepOutput.main.ts';
import { ServerStepOutput } from './serverStepOutput.main.ts';

export class ServerStepHandler extends SetupStepHandler {
  private readonly connection: SetupConnection;
  private readonly files: HostFiles;

  constructor(connection: SetupConnection, files: HostFiles) {
    super();
    this.connection = connection;
    this.files = files;
  }

  isMatch(given: SetupStepInput) {
    return given.id === 'server';
  }

  async handle() {
    const output = await this.connection.runScript(this.files.serverScript());
    return new ServerStepOutput(SetupStepOutput.endOf(output), output.told('outdated') !== undefined);
  }
}
