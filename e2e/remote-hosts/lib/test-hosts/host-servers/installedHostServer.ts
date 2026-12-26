import type { TestHost } from '../testHost.ts';

// The app's host server on a test's host, once the app's command has installed it there, for
// a test to have something go wrong with it. What differs between the app's two kinds of host
// is in SshHostServer and ContainerHostServer.
export abstract class InstalledHostServer {
  protected readonly host: TestHost;
  // Where it keeps its data, for a script that runs beside it (run).
  protected abstract readonly data: string;

  constructor(host: TestHost) {
    this.host = host;
  }

  // Runs script beside it, as the user that it runs as, in the container when that's where it
  // runs, and resolves with what it printed.
  abstract run(script: string): Promise<string>;

  // Kills it, with every claude that it runs, as Linux does when the host is out of memory. It
  // starts again by itself, as it does whenever it ends.
  abstract kill(): Promise<void>;

  // Removes it from the host, as someone does who no longer wants it there.
  abstract remove(): Promise<void>;

  // Puts one from a newer version of Floqix in its place, which this version of the app can't
  // speak with.
  abstract upgrade(): Promise<void>;

  // Has a program there that listens on any port that's free get one of count ports from first
  // on.
  abstract giveFreePorts(first: number, count: number): Promise<void>;

  // Has its connections to the app end, as when a router on the way restarts. The app connects
  // again by itself, unless something keeps it from it.
  async disconnect() {
    // The brackets keep the pattern from finding the command that looks for it.
    await this.host.root("pkill --signal KILL --full 'ssh[d].*@notty'");
  }

  // Has the pairing code that the app's command gave it expire, as it does 15 minutes after the
  // command has run.
  async expireCode() {
    await this.run(`sed -i -E 's/"until":[0-9]+/"until":0/' ${this.data}/ssh/pairing/*`);
  }

  // The command that makes its code a newer version's, in file, which says which version of the
  // protocol it speaks.
  protected static newer(file: string) {
    return `sed -i 's/VERSION = 1;/VERSION = 99;/' ${file}`;
  }

  // The command that has Linux pick a free port among count from first on, in the network that
  // it runs in.
  protected static freePorts(first: number, count: number) {
    return `sysctl --write net.ipv4.ip_local_port_range='${first} ${first + count - 1}'`;
  }
}
