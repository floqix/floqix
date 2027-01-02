// host-server setup <key>, or setup <key> --mount <folder> for a container to have a folder of
// the host's mounted: what the app's command sets the host up with, in its arguments, in
// environment variables and on its stdin, each checked as it's read. What isn't right is said
// for the person who ran it.
import { AppKey } from '../appKey.ts';
import { MountedFolder } from '../../host/container/mountedFolder.ts';
import type { SetupOptions } from '../../host/interfaces/SetupOptions.ts';
import { SetupProblem } from '../../host/setupProblem.ts';
import { PairingCode } from '../../pairing-codes/pairing-code/pairingCode.ts';
import { CommandInput } from '../commandInput.ts';

export class SetupCommandInput extends CommandInput implements SetupOptions {
  // The port the app connects to unless it's given another.
  private static readonly PORT = 2222;

  // What the folder to mount comes after. It's an argument rather than an environment variable,
  // as an image from before it then refuses the command, where it would take no notice of a
  // variable, and set up a container without the folder.
  private static readonly MOUNT = '--mount';

  readonly key: string;
  readonly code?: string;
  readonly port: number;
  readonly mount?: string;

  // The host's hostname, which a container can't see, from the command of an app from before
  // pairing (see HostLine).
  readonly hostname?: string;

  // From what setup was run with (given), and what was piped to it (piped).
  constructor(given: CommandInput, piped: string) {
    super(given.command, given.args);
    this.key = SetupCommandInput.keyOf(given.args);
    this.code = SetupCommandInput.codeOf(piped);
    this.port = SetupCommandInput.portOf(process.env.FLOQIX_PORT);
    this.mount = SetupCommandInput.mountOf(given.args);
    this.hostname = process.env.FLOQIX_NAME;
  }

  // The app's public key, from setup's arguments (args), which it comes first of.
  static keyOf(args: string[]) {
    const mountAt = args.indexOf(SetupCommandInput.MOUNT);
    const key = AppKey.of(args.slice(0, mountAt === -1 ? undefined : mountAt).join(' '));
    if (!key) throw new SetupProblem('Give the app\'s key, as its command does: host-server setup "ssh-ed25519 AAAA… floqix-app".');
    return key;
  }

  // The pairing code the command piped setup (piped), or undefined when it piped none, as an app
  // from before pairing's doesn't.
  static codeOf(piped: string) {
    if (piped.trim() === '') return undefined;
    const code = PairingCode.of(piped);
    if (!code) throw new SetupProblem("What was piped to this command isn't the app's pairing code. Copy the command from the app again.");
    return code;
  }

  // The folder of the host's to mount, from setup's arguments (args), or '' for none when
  // nothing comes after --mount, and undefined when they don't say.
  static mountOf(args: string[]) {
    const mountAt = args.indexOf(SetupCommandInput.MOUNT);
    if (mountAt === -1) return undefined;
    const text = args.slice(mountAt + 1).join(' ');
    if (text.trim() === '') return '';
    const folder = MountedFolder.pathOf(text);
    if (folder === undefined) throw new SetupProblem(`${text} isn't an absolute path. Enter the folder in the app again, then run the command it shows.`);
    return folder;
  }

  // The port to publish the server on, from FLOQIX_PORT (text): 2222 unless it's given, and
  // 0 for any that's free.
  static portOf(text?: string) {
    if (text === undefined || text === '') return SetupCommandInput.PORT;
    const port = Number(text);
    if (!/^\d+$/.test(text) || port > 65535) throw new SetupProblem(`FLOQIX_PORT is ${text}, which isn't a port.`);
    return port;
  }
}
