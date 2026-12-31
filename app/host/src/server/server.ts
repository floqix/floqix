// The host server's socket (see CLAUDE.md, beside src/), which host-server connect joins
// the app to. It listens there, and hands each connection that comes in to a Connection.
import fs from 'node:fs';
import net from 'node:net';
import type { BusEventStore } from '../busEventStore.ts';
import { Connection } from './connection/connection.ts';
import type { HostServerUpdater } from '../host-server-updater/hostServerUpdater.ts';
import type { HostHealth } from '../hostHealth.ts';
import type { PairingCodes } from '../pairing-codes/pairingCodes.ts';
import type { Processes } from '../processes/processes.ts';

export class Server {
  // Whether a server answers at socketPath.
  private static answers(socketPath: string) {
    return new Promise<boolean>((resolve) => {
      const probe = net.connect(socketPath);
      probe.once('connect', () => {
        probe.destroy();
        resolve(true);
      });
      probe.once('error', () => resolve(false));
    });
  }

  // Listens for connections at socketPath, a Unix socket's path (a named pipe's in the
  // tests on Windows), and serves processes to each, and the pairing codes the app's
  // commands left (pairing), when there are any to prove, as one that runs on kind (one of
  // Protocol.HOST_KINDS, the container unless another is given), at version, and checks its
  // host's health (health), updates itself (updater) and stores the events that its event bus
  // receives (busEvents), if it does. A socket file left by a server that was killed would
  // keep it from listening, so it goes first, unless a server answers there.
  static async listen(
    socketPath: string,
    processes: Processes,
    log: (message: string) => void = () => {},
    pairing?: PairingCodes,
    kind = 'container',
    version = '',
    health?: HostHealth,
    updater?: HostServerUpdater,
    busEvents?: BusEventStore,
  ) {
    if (await Server.answers(socketPath)) throw new Error(`A host server is running at ${socketPath} already.`);
    Server.removeOldSocketFile(socketPath);
    const server = net.createServer((socket) => new Connection(socket, socket, processes, log, { kind, version, pairing, health, updater, busEvents }));
    await Server.startListening(server, socketPath);
    return server;
  }

  // Removes the socket file at socketPath that a server that was killed left there.
  private static removeOldSocketFile(socketPath: string) {
    try {
      fs.rmSync(socketPath, { force: true });
    } catch {
      // A named pipe isn't a file, and goes when its server does.
    }
  }

  // Has server listen at socketPath, and resolves once it does, or rejects with why it
  // can't.
  private static startListening(server: net.Server, socketPath: string) {
    return new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(socketPath, () => {
        server.off('error', reject);
        resolve();
      });
    });
  }
}
