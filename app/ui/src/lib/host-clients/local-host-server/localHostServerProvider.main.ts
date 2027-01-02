// Runs in the main process (see the top of main.ts): says which host server the app has on the
// local machine: the one that comes with the app, or in an app started with --mock-claude,
// whose chats there need none, a mock of it.
import path from 'node:path';
import { app } from 'electron';
import { AppFlags } from '../../app-flags/appFlags.main.ts';
import type { LocalHostServer } from './localHostServer.main.ts';
import { MockLocalHostServer } from './mockLocalHostServer.main.ts';
import { RealLocalHostServer } from './real-local-host-server/realLocalHostServer.main.ts';

export class LocalHostServerProvider {
  // The host server on the local machine. The real one runs from the host folder, which is
  // beside the app's both in the repository and in an installed copy, and has a folder for its
  // data in the app's own.
  static get(): LocalHostServer {
    if (AppFlags.MOCK_CLAUDE.isGiven()) return new MockLocalHostServer();
    return new RealLocalHostServer(path.join(app.getAppPath(), '..', 'host', 'src', 'main.ts'), path.join(app.getPath('userData'), 'host-server'));
  }
}
