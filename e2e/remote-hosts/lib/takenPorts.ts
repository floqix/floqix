import { once } from 'node:events';
import net from 'node:net';
import type { TestContext } from 'node:test';

// Ports of the local machine that other programs already listen on.
export class TakenPorts {
  // The first, and how many follow it, itself among them.
  readonly first: number;
  readonly count: number;

  private constructor(first: number, count: number) {
    this.first = first;
    this.count = count;
  }

  // Takes count ports from first on, until the test t ends.
  static async take(t: TestContext, first: number, count: number) {
    const ports = Array.from({ length: count }, (_, index) => first + index);
    await Promise.all(ports.map((port) => TakenPorts.listen(t, port)));
    return new TakenPorts(first, count);
  }

  private static async listen(t: TestContext, port: number) {
    const server = net.createServer().listen(port, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
  }
}
