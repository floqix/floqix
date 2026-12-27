import { randomInt } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Docker } from './docker.ts';
import { PreparedFiles } from './preparedFiles.ts';
import { ThrowawayMachine } from './throwawayMachine.ts';

// A network of a test's own in the runner's Docker, which its hosts are on, and the runner
// too, at its gateway's address, where the mock internet answers them (see MockInternet).
// Tests that run side by side each have one, so they never meet.
export class TestNetwork {
  // How the addresses of every test's network start, in a private range that neither
  // GitHub's runners nor Docker take addresses from.
  private static readonly RANGE = '10.77';
  // What Docker says when another test's network has the same addresses.
  private static readonly TAKEN = /overlaps|already exists/;

  // Its name in Docker, which the names of what's on it start with.
  readonly name: string;
  // The file on the runner that its hosts have as /etc/resolv.conf, which has them ask the
  // mock internet for every name.
  readonly resolvConf: string;
  private readonly prefix: string;
  // The last part of the address that the next host gets.
  private nextHost = 10;

  private constructor(name: string, prefix: string) {
    this.name = name;
    this.prefix = prefix;
    this.resolvConf = path.join(PreparedFiles.FOLDER, `${name}-resolv.conf`);
    fs.writeFileSync(this.resolvConf, `nameserver ${this.gateway()}\n`);
  }

  // Creates one, with addresses that no other test's has.
  static async create() {
    for (;;) {
      const network = randomInt(256);
      const name = `${ThrowawayMachine.PREFIX}${network}`;
      const prefix = `${TestNetwork.RANGE}.${network}`;
      const { exitCode, printed } = await Docker.run('network', 'create', '--subnet', `${prefix}.0/24`, name);
      if (exitCode === 0) return new TestNetwork(name, prefix);
      if (!TestNetwork.TAKEN.test(printed)) throw new Error(`Couldn't create a network: ${printed.trim()}`);
    }
  }

  // The runner's address on it.
  gateway() {
    return `${this.prefix}.1`;
  }

  // An address for another host, which none on it has had.
  newAddress() {
    const address = `${this.prefix}.${this.nextHost}`;
    this.nextHost += 1;
    return address;
  }

  // Removes it, once nothing is on it.
  async remove() {
    fs.rmSync(this.resolvConf);
    await Docker.check('network', 'rm', this.name);
  }
}
