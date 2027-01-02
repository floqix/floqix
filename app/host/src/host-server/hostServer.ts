// A host server: what runs claude for the app on a host, and for the sessions on the local
// machine (see CLAUDE.md, beside src/). It keeps the claude processes, and answers what the
// app asks of them and of the host, on each connection that the app has to it. Its parts tell
// each other what has happened through its event bus.
import path from 'node:path';
import type { Readable, Writable } from 'node:stream';
import { BusEventStore } from '../bus-event-store/busEventStore.ts';
import type { ClaudeCli } from './claude-cli/claudeCli.ts';
import { ClaudeCliProvider } from './claude-cli/claudeCliProvider.ts';
import { CopiesFolder } from './copies-folder/copiesFolder.ts';
import { EventBus } from '../event-bus/eventBus.ts';
import { HealthChecksProvider } from './health-checks/healthChecksProvider.ts';
import { HostServerUpdaterProvider } from './host-server-updater/hostServerUpdaterProvider.ts';
import { PairingCodes } from '../pairing-codes/pairingCodes.ts';
import { Connection } from './connection/connection.ts';
import type { ConnectionOptions } from './connection/ConnectionOptions.ts';
import { HostHealth } from './hostHealth.ts';
import type { HostServerOptions } from './interfaces/HostServerOptions.ts';
import { MessageDispatcher } from './messageDispatcher.ts';
import { Processes } from './processes/processes.ts';
import { ServerSocket } from './serverSocket.ts';

export class HostServer {
  // Its processes, its event bus, and what that has received, which a test can use as the server
  // does.
  readonly processes: Processes;
  readonly eventBus: EventBus;
  readonly busEvents: BusEventStore;
  private readonly claude: ClaudeCli;
  private readonly copies: CopiesFolder;
  private readonly log: (message: string) => void;
  private readonly connectionOptions: ConnectionOptions;
  // Where it listens, if it does.
  private socket?: ServerSocket;

  // It has the processes of the server that kept its records in dataDir before it, and starts
  // none by itself.
  constructor({
    dataDir,
    eventsDir = dataDir,
    copiesDir = path.join(dataDir, 'copies'),
    kind = 'container',
    version = '',
    claude = ClaudeCliProvider.get(),
    claudeInstaller,
    browser,
    healthChecks = HealthChecksProvider.get(kind, dataDir),
    log = () => {},
    restart,
    updater = restart && HostServerUpdaterProvider.get({ kind, version, restart, log }),
  }: HostServerOptions) {
    this.claude = claude;
    this.copies = new CopiesFolder(copiesDir, log);
    this.log = log;
    this.busEvents = new BusEventStore(() => eventsDir, log);
    this.eventBus = new EventBus(log, this.busEvents);
    this.processes = new Processes({ dataDir, claude, copies: this.copies, claudeInstaller, browser, eventBus: this.eventBus, log });
    new MessageDispatcher(this.processes, this.eventBus);
    const health = new HostHealth(healthChecks, this.eventBus, log);
    this.connectionOptions = { kind, version, copies: this.copies, pairingCodes: new PairingCodes(dataDir), health, updater, busEvents: this.busEvents };
  }

  // Listens at socketPath, a Unix socket's path (a named pipe's in the tests on Windows), and
  // serves each connection that comes in. It rejects when a host server listens there already. The
  // copies that are no longer used go first, as no claude runs here until an app has connected.
  async listen(socketPath: string) {
    await this.copies.deleteUnused();
    this.socket = new ServerSocket(socketPath, (connection) => this.serve(connection, connection));
    await this.socket.listen();
  }

  // Serves one connection, whose requests come in on input, and whose answers and events go to
  // output: the same stream for a socket, or a program's stdin and stdout.
  serve(input: Readable, output: Writable) {
    new Connection(input, output, this.processes, this.log, this.connectionOptions);
  }

  // Updates Claude Code, if it's installed, while the server gets on with its work.
  updateClaude() {
    this.claude.update(this.log);
  }

  // Stops listening, and ends every process, killing those that go on after graceMs, which
  // records how each ended. Then it's done with its event bus's store too.
  async stop(graceMs?: number) {
    this.socket?.close();
    await this.processes.shutdown(graceMs);
    this.busEvents.close();
  }
}
