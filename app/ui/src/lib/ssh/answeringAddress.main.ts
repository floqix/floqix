// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: which of a host's addresses the app logs in to over SSH (see Ssh.connect): the
// first that answers.
import net from 'node:net';

// Where an SSH server listens: its host, and its port there.
type Address = { host: string; port: number };

export class AnsweringAddress {
  // How long the addresses have to answer, in ms, before they time out. ssh itself then
  // waits 10s for the one that did.
  private static readonly ANSWER_MS = 8000;

  // The first of addresses that answers, or a rejection that names them when none does. A
  // host with one address, as Add a host and Add a container give it, gets one connection,
  // ssh's own, which fails when nothing answers: finding out first would take another, and a
  // firewall may limit how many one machine makes.
  static async of(addresses: Address[]) {
    const at = addresses.length === 1 ? addresses[0] : await AnsweringAddress.first(addresses);
    if (!at) throw new Error(`Nothing answered at ${addresses.map((each) => each.host).join(' or ')}.`);
    return at;
  }

  // The first of addresses that takes a connection on its port, all tried at once, or
  // undefined once none has within ANSWER_MS, or each has turned the app away.
  private static first(addresses: Address[]): Promise<Address | undefined> {
    const answered = Promise.withResolvers<Address | undefined>();
    const sockets = addresses.map((address) => {
      const socket = net.connect(address);
      socket.once('connect', () => answered.resolve(address));
      socket.once('error', () => {
        if (sockets.every((each) => each.destroyed)) answered.resolve(undefined);
      });
      return socket;
    });
    const late = setTimeout(() => answered.resolve(undefined), AnsweringAddress.ANSWER_MS);
    return answered.promise.finally(() => {
      clearTimeout(late);
      for (const socket of sockets) socket.destroy();
    });
  }
}
