// host-server setup <key>: the public key of the app to set the host up for.
import { CommandInput } from '../commandInput.ts';

export class SetupCommandInput extends CommandInput {
  readonly key: string;

  constructor(given: CommandInput) {
    super(given.command, given.args);
    this.key = given.args.join(' ');
  }
}
