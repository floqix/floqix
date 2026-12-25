// Verifies that it's the host the app's command ran on, by the pairing code, or for one the
// app has set up before, by its host key, which the app trusts already.
import type { HostFiles } from '../../../../../../../../../../../../lib/hostFiles.main.ts';
import { SetupFailure } from '../../../setupFailure.main.ts';
import type { SetupConnection } from '../../setupConnection.main.ts';
import { SetupStepHandler } from '../setupStepHandler.main.ts';
import type { SetupStepInput } from '../setupStepInput.main.ts';
import { VerifyStepInput } from './verifyStepInput.main.ts';
import { VerifyStepOutput } from './verifyStepOutput.main.ts';

export class VerifyStepHandler extends SetupStepHandler {
  private readonly connection: SetupConnection;
  private readonly files: HostFiles;

  constructor(connection: SetupConnection, files: HostFiles) {
    super();
    this.connection = connection;
    this.files = files;
  }

  isMatch(given: SetupStepInput) {
    return given.id === 'verify';
  }

  async handle(given: SetupStepInput) {
    const input = new VerifyStepInput(given);
    const output = await this.connection.runScript(this.files.script('pairing'));
    const wasTrusted = await this.connection.isHostKeyTrusted();
    if (!wasTrusted && output.told('code') !== input.code) {
      throw new SetupFailure(`The pairing code on ${input.address} doesn't match. Run this command there, then try again.`);
    }
    return new VerifyStepOutput(wasTrusted, await this.connection.trustHostKey(), output.told('user') ?? '');
  }
}
