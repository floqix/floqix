// Installs the Node.js that runs the host server (see NodeRelease).
import type { HostFiles } from '../../../../../../../../../../../../lib/hostFiles.main.ts';
import { SetupFailure } from '../../../setupFailure.main.ts';
import { NodeRelease } from '../../nodeRelease.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import type { SetupProgress } from '../../setupProgress.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { SetupStepOutput } from '../setupStepOutput.main.ts';
import { NodeStepInput } from './nodeStepInput.main.ts';

export class NodeStepHandler extends SetupStepHandler {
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
    return given.id === 'node';
  }

  async handle(given: SetupStepInput) {
    const input = new NodeStepInput(given);
    const build = NodeRelease.buildFor(input.arch);
    if (!build) throw new SetupFailure(`Node.js has no build for the architecture of ${input.address}.`);
    const { arch, sha256, size } = build;
    this.progress.say({ version: NodeRelease.VERSION, size });
    const output = await this.connection.runScript(this.files.script('node', { version: NodeRelease.VERSION, arch, sha256 }));
    return new SetupStepOutput(SetupStepOutput.endOf(output));
  }
}
