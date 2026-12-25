// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the steps of a Linux host's setup (see LinuxSetup), each run by a handler of
// its own, in a folder with its input and output.
import type { HostFiles } from '../../hostFiles.main.ts';
import type { LoginPace } from '../loginPace.main.ts';
import type { SetupConnection } from '../setupConnection.main.ts';
import type { SetupProgress } from '../setupProgress.main.ts';
import { ClaudeStepHandler } from './claude/claudeStepHandler.main.ts';
import { NodeStepHandler } from './node/nodeStepHandler.main.ts';
import { ReachStepHandler } from './reach/reachStepHandler.main.ts';
import { ServerStepHandler } from './server/serverStepHandler.main.ts';
import { ServiceStepHandler } from './service/serviceStepHandler.main.ts';
import type { SetupStepHandler } from './setupStepHandler.main.ts';
import type { SetupStepInput } from './setupStepInput.main.ts';
import type { SetupStepOutput } from './setupStepOutput.main.ts';
import { SystemStepHandler } from './system/systemStepHandler.main.ts';
import { VerifyStepHandler } from './verify/verifyStepHandler.main.ts';

export class SetupStepHandlers {
  private readonly handlers: SetupStepHandler[];

  // For the setup that connects to the host through connection, with the scripts in files,
  // logs in at pace until the app's command has run there, and says in progress where it has
  // got to.
  constructor(connection: SetupConnection, files: HostFiles, pace: LoginPace, progress: SetupProgress) {
    this.handlers = [
      new ReachStepHandler(connection, progress),
      new VerifyStepHandler(connection, files, pace, progress),
      new SystemStepHandler(connection, files, progress),
      new NodeStepHandler(connection, files, progress),
      new ServerStepHandler(connection, files),
      new ClaudeStepHandler(connection, files),
      new ServiceStepHandler(connection, files),
    ];
  }

  // Has the handler of the step that given names run it.
  async handle(given: SetupStepInput): Promise<SetupStepOutput> {
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    throw new Error(`The setup has no step called ${given.id}.`);
  }
}
