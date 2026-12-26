// host-server authorize <key>: the app's public key, and the pairing code that setup hands it
// in FLOQIX_PAIRING, if any.
import { CommandInput } from '../commandInput.ts';

export class AuthorizeCommandInput extends CommandInput {
  readonly key: string;
  readonly code: string | undefined;

  constructor(given: CommandInput) {
    super(given.command, given.args);
    this.key = given.args.join(' ');
    this.code = process.env.FLOQIX_PAIRING;
  }
}
