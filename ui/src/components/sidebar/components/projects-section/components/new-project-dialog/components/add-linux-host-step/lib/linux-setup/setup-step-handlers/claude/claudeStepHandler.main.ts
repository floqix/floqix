// Installs Claude Code, unless the user has it.
import type { HostFiles } from '../../../../../../../../../../../../lib/hostFiles.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { SetupStepOutput } from '../setupStepOutput.main.ts';

export class ClaudeStepHandler extends SetupStepHandler {
  private readonly connection: SetupConnection;
  private readonly files: HostFiles;

  constructor(connection: SetupConnection, files: HostFiles) {
    super();
    this.connection = connection;
    this.files = files;
  }

  isMatch(given: SetupStepInput) {
    return given.id === 'claude';
  }

  async handle() {
    const output = await this.connection.runScript(this.files.script('claude'));
    return new SetupStepOutput(SetupStepOutput.endOf(output));
  }
}
