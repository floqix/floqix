import type { TestHost } from './testHost.ts';

// A disk of its own for a folder of a test's host, which is soon full: it has only as much
// room as the test gives it.
export class HostDisk {
  private readonly host: TestHost;
  private readonly folder: string;

  private constructor(host: TestHost, folder: string) {
    this.host = host;
    this.folder = folder;
  }

  // Puts folder on host, with what it holds, on a disk of the size given, such as 40m.
  static async mount(host: TestHost, folder: string, size: string) {
    const copy = '/tmp/on-the-disk-before';
    await host.root(`cp -a ${folder} ${copy} && mount -t tmpfs -o size=${size} tmpfs ${folder} && cp -a ${copy}/. ${folder} && rm -r ${copy}`);
    return new HostDisk(host, folder);
  }

  // Makes room on it: it's of the size given from now on.
  async grow(size: string) {
    await this.host.root(`mount -o remount,size=${size} ${this.folder}`);
  }
}
