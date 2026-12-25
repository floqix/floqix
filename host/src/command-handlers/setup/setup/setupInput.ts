// What the app's command gives host-server setup, in environment variables and on its stdin,
// each checked as it's read. What isn't right is said for the person who ran it.
import { Pairing } from '../../../pairing.ts';
import { SetupProblem } from '../../../setupProblem.ts';

export class SetupInput {
  // The port the app connects to unless it's given another.
  private static readonly PORT = 2222;

  // The container's name, from FLOQIX_CONTAINER (text): floqix unless it's given, and one
  // that Docker would take, which its volumes' names start with.
  static containerNameOf(text: string | undefined) {
    if (text === undefined || text === '') return 'floqix';
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]+$/.test(text)) throw new SetupProblem(`FLOQIX_CONTAINER is ${text}, which isn't a container's name.`);
    return text;
  }

  // The port to publish the server on, from FLOQIX_PORT (text): 2222 unless it's given, and
  // 0 for any that's free.
  static portOf(text: string | undefined) {
    if (text === undefined || text === '') return SetupInput.PORT;
    const port = Number(text);
    if (!/^\d+$/.test(text) || port > 65535) throw new SetupProblem(`FLOQIX_PORT is ${text}, which isn't a port.`);
    return port;
  }

  // The pairing code the command piped setup (piped), or null when it piped none, as an app
  // from before pairing's doesn't.
  static codeOf(piped: string) {
    if (piped.trim() === '') return null;
    const code = Pairing.codeOf(piped);
    if (!code) throw new SetupProblem("What was piped to this command isn't the app's pairing code. Copy the command from the app again.");
    return code;
  }
}
