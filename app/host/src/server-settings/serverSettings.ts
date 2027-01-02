// Where the host server listens and what it runs with, from its environment. The defaults,
// here and in Processes, are the container's, so packaging/container/Dockerfile sets only
// UPDATE_CLAUDE and VERSION. What differs on an SSH host, packaging/ssh-host/floqix sets, and
// on the local machine, the app. The tests set what each needs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Protocol } from '../protocol/protocol.ts';
import { ShellWord } from './shellWord.ts';

export class ServerSettings {
  // The socket the server listens at.
  static readonly SOCKET = process.env.HOST_SERVER_SOCKET || '/tmp/host-server.sock';

  // The folder the server keeps its records in.
  static readonly DATA = process.env.HOST_SERVER_DATA || '/var/lib/host-server';

  // The folder that the copies of your skills and plugins are in (see CopiesFolder), which is in the home
  // folder of the user that claude runs as, for Claude to read them there.
  static readonly COPIES = process.env.HOST_SERVER_COPIES || path.join(os.homedir(), '.floqix', 'copies');

  // The program claude is given as its browser, when it isn't the container's.
  static readonly BROWSER = process.env.HOST_SERVER_BROWSER || undefined;

  // What the server runs on, which it tells an app that expected the other (see Handshake):
  // one of Protocol.HOST_KINDS, the container unless HOST_SERVER_KIND names another.
  static readonly KIND = Protocol.HOST_KINDS.find((kind) => kind === process.env.HOST_SERVER_KIND) ?? 'container';

  // The host-server command, by its path, which setup runs again to authorize a key, and the
  // SSH server runs, to connect, as an app logs in.
  static readonly COMMAND = process.env.HOST_SERVER_COMMAND || '/usr/local/bin/host-server';

  // The one command an app's key may run on the SSH server, as its shell reads it.
  static readonly CONNECT = `${ShellWord.of(ServerSettings.COMMAND)} connect`;

  // The SSH server's config (sshd_config, beside src/).
  static readonly SSHD_CONFIG = process.env.HOST_SERVER_SSHD_CONFIG || '/etc/floqix/sshd_config';

  // The port the SSH server listens on. In the container it's always the same, which setup
  // publishes on the host as the one the app was given.
  static readonly SSH_PORT = Number(process.env.HOST_SERVER_SSH_PORT) || 2222;

  // The version of the host server's files on an SSH host, a hash of them, which
  // packaging/ssh-host/floqix reads from beside them.
  static readonly BUILD = process.env.HOST_SERVER_BUILD ?? '';

  // The version of the host server, the same for the container and an SSH host, such as
  // 1.6.7, which it tells the app in hello: that of the files it was installed from, on an SSH
  // host and in a container whose server has updated itself, or the image's, which its
  // Dockerfile sets as it's built. Built here, it has none.
  static readonly VERSION = ServerSettings.installedVersion() ?? process.env.HOST_SERVER_VERSION ?? '';

  // The URL of the archive that has the latest version of the host server, which it updates
  // itself from (see RealHostServerUpdater).
  static readonly ARCHIVE = process.env.HOST_SERVER_ARCHIVE || 'https://floqix.com/host-server.tar.gz';

  // Whether claude and its programs run with the environment of a terminal of the user's
  // (see SshHost.enterLoginEnvironment).
  static readonly LOGIN = Boolean(process.env.HOST_SERVER_LOGIN);

  // Whether the server updates Claude Code as it starts (see ClaudeCli.update), as in the
  // container. An SSH host's is the user's own, for them to update.
  static readonly UPDATE_CLAUDE = Boolean(process.env.HOST_SERVER_UPDATE_CLAUDE);

  // Whether a mock takes the place of claude (see ClaudeCliProvider), as in a test that runs the
  // whole program.
  static readonly MOCK_CLAUDE = Boolean(process.env.HOST_SERVER_MOCK_CLAUDE);

  // The version that packaging/pack.sh packed these files as, in a file beside src/, or null
  // when they weren't packed by it, as those in the image aren't.
  private static installedVersion() {
    try {
      return fs.readFileSync(new URL('../../version', import.meta.url), 'utf8').trim();
    } catch {
      return null;
    }
  }
}
