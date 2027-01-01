// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of the host server on the local machine (see app/host/CLAUDE.md, at
// the repository's root), which runs the chats' claudes there as the ones in a container and on
// an SSH host run them there: the real one (RealLocalHostServer), and a mock of it, in an app
// started with --mock-claude (MockLocalHostServer). LocalHostServerProvider says which of them
// the app has.
import type { ConnectCommand } from '../../hostServerConnection.main.ts';

export abstract class LocalHostServer {
  // Starts it, and resolves with what the app talks to it through, as it does to a command that
  // joins it to a host server elsewhere (see ConnectCommand), or rejects with why it couldn't
  // start. Ending that ends it, and its claudes with it, and it can then be started again.
  abstract start(): Promise<ConnectCommand>;

  // Resolves once it has ended since it was last started, with every claude it ran.
  abstract ended(): Promise<void>;
}
