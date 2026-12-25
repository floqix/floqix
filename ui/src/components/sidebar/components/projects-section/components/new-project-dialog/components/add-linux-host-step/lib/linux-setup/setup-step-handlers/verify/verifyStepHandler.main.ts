// Waits until the app's command has run on the host, which it logs in to see, again and again
// at a pace that doesn't get the app blocked (LoginPace), and verifies that it's the host the
// command ran on, by the pairing code, or for one the app has set up before, by its host key,
// which the app trusts already.
import type { HostFiles } from '../../../hostFiles.main.ts';
import { SetupFailure, type ConnectionFailure } from '../../../setupFailure.main.ts';
import type { LoginPace } from '../../loginPace.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import type { SetupProgress } from '../../setupProgress.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { VerifyStepInput } from './verifyStepInput.main.ts';
import { VerifyStepOutput } from './verifyStepOutput.main.ts';

export class VerifyStepHandler extends SetupStepHandler {
  // How often it looks whether it's time to log in, in ms.
  private static readonly PACE_MS = 500;

  private readonly connection: SetupConnection;
  private readonly files: HostFiles;
  private readonly pace: LoginPace;
  private readonly progress: SetupProgress;

  constructor(connection: SetupConnection, files: HostFiles, pace: LoginPace, progress: SetupProgress) {
    super();
    this.connection = connection;
    this.files = files;
    this.pace = pace;
    this.progress = progress;
  }

  isMatch(given: SetupStepInput) {
    return given.id === 'verify';
  }

  // The command has run already on a host the app knows from before, so it logs in there at
  // once, and anywhere else, once the user has copied the command.
  async handle(given: SetupStepInput) {
    const input = new VerifyStepInput(given);
    if (await this.connection.isKnown()) this.pace.commandMayHaveRun('now');
    else this.progress.waitForCommand();
    for (;;) {
      while (!this.pace.isDue()) await this.connection.wait(VerifyStepHandler.PACE_MS);
      this.pace.start();
      this.progress.countFromNow();
      try {
        return await this.pair(input);
      } catch (error) {
        if (!(error instanceof SetupFailure && error.connection)) throw error;
        await this.notPaired(error.connection, error.message);
      }
    }
  }

  // Logs in and verifies the host.
  private async pair({ address, code }: VerifyStepInput) {
    const output = await this.connection.runScriptOnce(this.files.script('pairing'));
    const wasTrusted = await this.connection.isHostKeyTrusted();
    if (!wasTrusted && output.told('code') !== code) {
      throw new SetupFailure(`Another command from Floqix ran on ${address} before. Run this one there too.`, 'no-code');
    }
    return new VerifyStepOutput(wasTrusted, await this.connection.trustHostKey(), output.told('user') ?? '');
  }

  // The app couldn't pair with the host, because of what came of connecting (why, which
  // problem says in words), so it says what it waits for before it tries again.
  private async notPaired(why: ConnectionFailure, problem: string) {
    if (why === 'no-connection') {
      this.progress.waitFor(problem);
      await this.connection.waitOutLimit();
      this.pace.commandMayHaveRun('now');
    } else if (why === 'no-code') {
      this.pace.succeeded();
      this.progress.waitForCommand(problem);
    } else {
      this.pace.failed();
      if (why === 'not-authorized') this.progress.waitForCommand();
      else this.progress.waitFor(problem);
    }
  }
}
