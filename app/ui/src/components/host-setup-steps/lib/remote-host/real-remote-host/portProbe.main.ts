// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: whether a host accepts connections on a port, for setting one up (see RemoteHost).
import net from 'node:net';
import { ClosedPort } from '../port-answer/closedPort.main.ts';
import { NoAnswer } from '../port-answer/noAnswer.main.ts';
import { OpenPort } from '../port-answer/openPort.main.ts';
import type { PortAnswer } from '../port-answer/portAnswer.main.ts';
import { UnresolvedHostname } from '../port-answer/unresolvedHostname.main.ts';

export class PortProbe {
  // How long the host has to answer, in ms.
  private static readonly ANSWER_MS = 3000;

  // What's at port of the host at address now. signal ends the probe.
  static async run({ address, port }: { address: string; port: number }, signal: AbortSignal): Promise<PortAnswer> {
    const answered = Promise.withResolvers<PortAnswer>();
    const socket = net.connect({ host: address, port, signal });
    socket.setTimeout(PortProbe.ANSWER_MS, () => answered.resolve(new NoAnswer()));
    socket.once('connect', () => answered.resolve(new OpenPort()));
    socket.on('error', (error: NodeJS.ErrnoException) => answered.resolve(PortProbe.answerOf(error.code)));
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
