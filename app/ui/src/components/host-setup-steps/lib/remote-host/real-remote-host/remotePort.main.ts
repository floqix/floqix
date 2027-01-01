// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a port of a remote host, which the app tries to connect to, to find out what's
// there, as it sets the host up (see RemoteHost).
import net from 'node:net';
import { ClosedPort } from '../port-answer/closedPort.main.ts';
import { NoAnswer } from '../port-answer/noAnswer.main.ts';
import { OpenPort } from '../port-answer/openPort.main.ts';
import type { PortAnswer } from '../port-answer/portAnswer.main.ts';
import { UnresolvedHostname } from '../port-answer/unresolvedHostname.main.ts';

export class RemotePort {
  // How long the host has to answer, in ms.
  private static readonly ANSWER_MS = 3000;
  private readonly address: string;
  private readonly port: number;

  // The port with the number port, of the host at address.
  constructor({ address, port }: { address: string; port: number }) {
    this.address = address;
    this.port = port;
  }

  // What's there now. signal ends the wait for it, as one that had no answer.
  async answer(signal: AbortSignal): Promise<PortAnswer> {
    const answered = Promise.withResolvers<PortAnswer>();
    const socket = net.connect({ host: this.address, port: this.port, signal });
    socket.setTimeout(RemotePort.ANSWER_MS, () => answered.resolve(new NoAnswer()));
    socket.once('connect', () => answered.resolve(new OpenPort()));
    socket.on('error', (error: NodeJS.ErrnoException) => answered.resolve(RemotePort.answerOf(error.code)));
    try {
      return await answered.promise;
    } finally {
      socket.destroy();
    }
  }

  // What an error connecting to the host, by its code, says is there.
  private static answerOf(code?: string): PortAnswer {
    if (code === 'ECONNREFUSED') return new ClosedPort();
    return code === 'ENOTFOUND' || code === 'EAI_AGAIN' ? new UnresolvedHostname() : new NoAnswer();
  }
}
