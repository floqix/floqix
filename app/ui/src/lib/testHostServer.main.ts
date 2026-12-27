// For the tests of the app's connections to hosts (see HostConnection): a host server (see
// app/host/CLAUDE.md, at the repository's root), run in the test's own process on a socket of
// its own, whose processes run the mocks of claude and of its installer that the host
// server's own tests run (see MockClaudeCli and MockClaudeInstaller), and the command that
// joins the app to it, host-server connect, as docker exec or ssh runs it on a host.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import type net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BusEventStore } from '../../../host/src/busEventStore.ts';
import { MockClaudeCli } from '../../../host/src/claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { MockClaudeInstaller } from '../../../host/src/claude-installer/mock-claude-installer/mockClaudeInstaller.ts';
import { EventBus } from '../../../host/src/event-bus/eventBus.ts';
import type { HostServerUpdate } from '../../../host/src/host-server-update/hostServerUpdate.ts';
import { MessageDispatcher } from '../../../host/src/messageDispatcher.ts';
import { Pairing } from '../../../host/src/pairing.ts';
import { Processes } from '../../../host/src/processes/processes.ts';
import { Server } from '../../../host/src/server/server.ts';
import { SshKeys } from '../../../host/src/sshKeys.ts';
import { Testing } from '../../../host/src/testing.ts';

export class TestHostServer {
  // The host-server command, whose connect joins a connection to the server.
  private static readonly HOST_SERVER = fileURLToPath(new URL('../../../host/src/main.ts', import.meta.url));

  // The host key of the server's SSH server, which its proof of a pairing code is tied to. It
  // runs none here.
  static readonly HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHostKeyOfTheContainersOwnSshServerForTests';

  // The server's processes, which a test can start and list as the server does, and its event
  // bus, which a test can subscribe to and publish on, with the store of what it has received.
  readonly processes: Processes;
  readonly eventBus: EventBus;
  private readonly busEvents: BusEventStore;
  // A folder of the test's own, which claude can start in.
  readonly folder: string;
  // The pairing codes kept for apps, as the command that sets a host up leaves them.
  readonly pairing: Pairing;
  private readonly socketPath: string;
  private readonly server: net.Server;
  // The connect commands started, for the test to drop their connections.
  private readonly commands: ChildProcessWithoutNullStreams[] = [];

  private constructor(folder: string, processes: Processes, eventBus: EventBus, busEvents: BusEventStore, pairing: Pairing, socketPath: string, server: net.Server) {
    this.folder = folder;
    this.processes = processes;
    this.eventBus = eventBus;
    this.busEvents = busEvents;
    this.pairing = pairing;
    this.socketPath = socketPath;
    this.server = server;
  }

  // A host server, listening, which installs Claude Code with claudeInstaller, and updates
  // itself with update, if it does.
  static async start(claudeInstaller = new MockClaudeInstaller(), update?: HostServerUpdate) {
    const folder = Testing.tempFolder();
    const dataDir = path.join(folder, 'data');
    const busEvents = new BusEventStore(() => dataDir);
    const eventBus = new EventBus(undefined, busEvents);
    const processes = new Processes({ dataDir, claude: new MockClaudeCli(), claudeInstaller, eventBus });
    new MessageDispatcher(processes, eventBus);
    const pairing = TestHostServer.pairingIn(dataDir);
    const socketPath = Testing.socketPath();
    const server = await Server.listen(socketPath, processes, undefined, pairing, undefined, undefined, undefined, update, busEvents);
    return new TestHostServer(folder, processes, eventBus, busEvents, pairing, socketPath, server);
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
    const hostKeyFile = SshKeys.hostKeyFile(dataDir);
    fs.mkdirSync(path.dirname(hostKeyFile), { recursive: true });
    fs.writeFileSync(`${hostKeyFile}.pub`, `${TestHostServer.HOST_KEY} floqix-host\n`);
    return new Pairing(dataDir);
  }

  // Stops the server, its processes and its connect commands, and deletes its folder.
  async stop() {
    await this.dropConnections();
    this.server.close();
    await this.processes.shutdown(1000);
    this.busEvents.close();
    fs.rmSync(this.folder, { recursive: true, force: true, maxRetries: 10 });
  }
}
