// What the app's command gives host-server setup, in environment variables and on its stdin,
// each checked as it's read. What isn't right is said for the person who ran it.
import { PairingCode } from '../../../pairing-codes/pairing-code/pairingCode.ts';
import { SetupProblem } from '../../../setupProblem.ts';

export class SetupInput {
  // The port the app connects to unless it's given another.
  private static readonly PORT = 2222;

  // The port to publish the server on, from FLOQIX_PORT (text): 2222 unless it's given, and
  // 0 for any that's free.
  static portOf(text?: string) {
    if (text === undefined || text === '') return SetupInput.PORT;
    const port = Number(text);
    if (!/^\d+$/.test(text) || port > 65535) throw new SetupProblem(`FLOQIX_PORT is ${text}, which isn't a port.`);
    return port;
  }

  // The pairing code the command piped setup (piped), or undefined when it piped none, as an app
  // from before pairing's doesn't.
  static codeOf(piped: string) {
    if (piped.trim() === '') return undefined;
    const code = PairingCode.of(piped);
    if (!code) throw new SetupProblem("What was piped to this command isn't the app's pairing code. Copy the command from the app again.");
    return code;
  }
}
