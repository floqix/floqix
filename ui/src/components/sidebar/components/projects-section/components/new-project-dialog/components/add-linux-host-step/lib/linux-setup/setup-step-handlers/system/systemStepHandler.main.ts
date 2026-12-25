// Checks that the host's operating system can run Claude Code.
import type { HostFiles } from '../../../../../../../../../../../../lib/hostFiles.main.ts';
import { NodeRelease } from '../../nodeRelease.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import type { SetupProgress } from '../../setupProgress.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { SystemStepOutput } from './systemStepOutput.main.ts';

export class SystemStepHandler extends SetupStepHandler {
  private readonly connection: SetupConnection;
  private readonly files: HostFiles;
  private readonly progress: SetupProgress;

  constructor(connection: SetupConnection, files: HostFiles, progress: SetupProgress) {
    super();
    this.connection = connection;
    this.files = files;
    this.progress = progress;
  }

  isMatch(given: SetupStepInput) {
    return given.id === 'system';
  }

  async handle() {
    const output = await this.connection.runScript(this.files.script('system'));
    const arch = output.told('arch');
    this.progress.say({ found: [output.told('os'), NodeRelease.buildFor(arch)?.archName].filter(Boolean).join(' · ') });
    return new SystemStepOutput(arch);
  }
}
