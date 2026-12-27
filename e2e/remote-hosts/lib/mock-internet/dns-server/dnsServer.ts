import dgram from 'node:dgram';
import dns from 'node:dns';
import { once } from 'node:events';
import net from 'node:net';
import { DnsQuery } from './dnsQuery.ts';

// Where a name is, for a host that asks (see DnsServer): its address, null when there's no
// such name, or undefined to leave it to the real DNS.
export type Lookup = (name: string) => string | null | undefined;

// The DNS server that a test's hosts ask for every name (see MockInternet): it answers as
// lookup says, and passes on what that leaves to the real DNS to the runner's own server.
export class DnsServer {
  private static readonly PORT = 53;
  // How long the runner's own DNS server has to answer, in ms, before the host asks again.
  private static readonly ANSWER_MS = 5000;

  private readonly socket = dgram.createSocket('udp4');
  private readonly lookup: Lookup;
  // The runner's own DNS server.
  private readonly real: string;
  private stopped = false;

  private constructor(lookup: Lookup) {
    this.lookup = lookup;
    const real = dns.getServers().find((server) => net.isIPv4(server));
    if (real === undefined) throw new Error('The runner has no DNS server with an IPv4 address.');
    this.real = real;
    this.socket.on('message', (message, from) => this.receive(new DnsQuery(message), from));
  }

  // Starts one that listens at address.
  static async start(address: string, lookup: Lookup) {
    const server = new DnsServer(lookup);
    server.socket.bind(DnsServer.PORT, address);
    await once(server.socket, 'listening');
    return server;
  }

  stop() {
    this.stopped = true;
    this.socket.close();
  }

  private receive(query: DnsQuery, from: dgram.RemoteInfo) {
    const address = this.lookup(query.name);
    if (address === undefined) this.passOn(query, from);
    else this.socket.send(address === null ? query.answerUnknown() : query.answerWith(address), from.port, from.address);
  }

  // Asks the runner's own server, and hands its answer to who asked, if one comes in time.
  private passOn(query: DnsQuery, from: dgram.RemoteInfo) {
    const socket = dgram.createSocket('udp4');
    const late = setTimeout(() => socket.close(), DnsServer.ANSWER_MS);
    // One that can't be reached is one that doesn't answer, so the host asks again.
    socket.on('error', () => {});
    socket.once('message', (answer) => {
      clearTimeout(late);
      socket.close();
      // By now, the host that asked may be gone, and this server stopped with it.
      if (!this.stopped) this.socket.send(answer, from.port, from.address);
    });
    socket.send(query.message, DnsServer.PORT, this.real);
  }
}
