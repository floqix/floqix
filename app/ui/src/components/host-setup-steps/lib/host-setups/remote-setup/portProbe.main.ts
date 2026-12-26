// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: whether a host accepts connections on a port, for setting one up (see RemoteHost).
import net from 'node:net';

// What the app finds at a host's address and port: something that accepts connections
// there ('open'); the host, with nothing listening on that port ('port-closed'); no answer
// at all ('no-answer'); or that its hostname doesn't resolve ('unresolved').
export type PortAnswer = 'open' | 'port-closed' | 'no-answer' | 'unresolved';

export class PortProbe {
  // How long the host has to answer, in ms.
  private static readonly ANSWER_MS = 3000;

  // What's at port of the host at address now. signal ends the probe.
  static async run({ address, port }: { address: string; port: number }, signal: AbortSignal): Promise<PortAnswer> {
    const answered = Promise.withResolvers<PortAnswer>();
    const socket = net.connect({ host: address, port, signal });
    socket.setTimeout(PortProbe.ANSWER_MS, () => answered.resolve('no-answer'));
    socket.once('connect', () => answered.resolve('open'));
    socket.on('error', (error: NodeJS.ErrnoException) => answered.resolve(PortProbe.answerOf(error.code)));
    try {
      return await answered.promise;
    } finally {
      socket.destroy();
    }
  }

  // What an error connecting to the host, by its code, says is there.
  private static answerOf(code: string | undefined): PortAnswer {
    if (code === 'ECONNREFUSED') return 'port-closed';
    return code === 'ENOTFOUND' || code === 'EAI_AGAIN' ? 'unresolved' : 'no-answer';
  }
}
