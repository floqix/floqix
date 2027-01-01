// For the tests of the app's connections to hosts (see HostConnection): a host server (see
// app/host/CLAUDE.md, at the repository's root), run in the test's own process on a socket of
// its own, which runs the mocks that the host server's own tests run, of claude, of its
// installer and of the health checks (see MockClaudeCli, MockClaudeInstaller and
// MockHealthChecks), and the command that joins the app to it, host-server connect, as docker
// exec or ssh runs it on a host.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MockClaudeCli } from '../../../host/src/host-server/claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { MockClaudeInstaller } from '../../../host/src/host-server/claude-installer/mock-claude-installer/mockClaudeInstaller.ts';
import { MockHealthChecks } from '../../../host/src/host-server/health-checks/mockHealthChecks.ts';
import { HostServer } from '../../../host/src/host-server/hostServer.ts';
import type { HostServerUpdater } from '../../../host/src/host-server/host-server-updater/hostServerUpdater.ts';
import { PairingCodes } from '../../../host/src/pairing-codes/pairingCodes.ts';
import { TestHostKey } from '../../../host/src/ssh-server/testHostKey.ts';
import { TestSocket } from '../../../host/src/test-helpers/testSocket.ts';
import { TempFolder } from '../../../host/src/test-helpers/tempFolder.ts';

export class TestHostServer {
  // The host-server command, whose connect joins a connection to the server.
  private static readonly HOST_SERVER = fileURLToPath(new URL('../../../host/src/main.ts', import.meta.url));

  // The host key of the server's SSH server, which its proof of a pairing code is tied to. It
  // runs none here.
  static readonly HOST_KEY = TestHostKey.TEXT;

  // A folder of the test's own, which claude can start in.
  readonly folder: string;
  // The pairing codes kept for apps, as the command that sets a host up leaves them.
  readonly pairing: PairingCodes;
  private readonly socketPath: string;
  private readonly server: HostServer;
  // The connect commands started, for the test to drop their connections.
  private readonly commands: ChildProcessWithoutNullStreams[] = [];

  private constructor(folder: string, pairing: PairingCodes, socketPath: string, server: HostServer) {
    this.folder = folder;
    this.pairing = pairing;
    this.socketPath = socketPath;
    this.server = server;
  }

  // A host server, listening, which installs Claude Code with claudeInstaller, and updates
  // itself with updater, if it does.
  static async start(claudeInstaller = new MockClaudeInstaller(), updater?: HostServerUpdater) {
    const folder = TempFolder.make();
    const dataDir = path.join(folder, 'data');
    const pairing = TestHostServer.pairingIn(dataDir);
    const server = new HostServer({ dataDir, claude: new MockClaudeCli(), claudeInstaller, healthChecks: new MockHealthChecks(), updater });
    const socketPath = TestSocket.newPath();
    await server.listen(socketPath);
    return new TestHostServer(folder, pairing, socketPath, server);
  }

  // The server's processes, which a test can start and list as the server does.
  get processes() {
    return this.server.processes;
  }

  // The server's event bus, which a test can subscribe to and publish on.
  get eventBus() {
    return this.server.eventBus;
  }

  // host-server connect, started, joined to the server: what docker exec or ssh runs on a
  // host, for the app to connect through.
  async connectCommand() {
    const command = spawn(process.execPath, [TestHostServer.HOST_SERVER, 'connect'], {
      env: { ...process.env, HOST_SERVER_SOCKET: this.socketPath },
    });
    await once(command, 'spawn');
    this.commands.push(command);
    return command;
  }

  // Ends every connect command started, as a network that goes drops a connection, and
  // resolves once each has ended.
  async dropConnections() {
    const running = this.commands.splice(0).filter((command) => command.exitCode === null && command.signalCode === null);
    for (const command of running) command.kill();
    await Promise.all(running.map((command) => once(command, 'close')));
  }

  // The pairing codes kept in the server's data (dataDir), beside HOST_KEY, as setup leaves
  // both there.
  private static pairingIn(dataDir: string) {
    TestHostKey.writeTo(dataDir);
    return new PairingCodes(dataDir);
  }

  // Stops the server, its processes and its connect commands, and deletes its folder.
  async stop() {
    await this.dropConnections();
    await this.server.stop(1000);
    fs.rmSync(this.folder, { recursive: true, force: true, maxRetries: 10 });
  }
}
