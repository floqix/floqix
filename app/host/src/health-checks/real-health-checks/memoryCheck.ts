// Whether there's memory left for claude: what Linux says is available, or what's left of the
// container's own limit, where it has one. Only Linux says either, so it isn't checked on the
// local machine, which may run Windows or macOS.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { HealthCheck } from './healthCheck.ts';

export class MemoryCheck extends HealthCheck {
  protected readonly name = 'memory';

  // The least that has to be left, in bytes: 256 MB, about what one more claude takes.
  private static readonly LEAST_LEFT = 2 ** 28;

  // The folder of the container's control group (cgroup v2), where Linux says what limits it.
  private static readonly CGROUP = '/sys/fs/cgroup';

  private readonly leastLeft: number;
  private readonly cgroup: string;

  constructor(leastLeft = MemoryCheck.LEAST_LEFT, cgroup = MemoryCheck.CGROUP) {
    super();
    this.leastLeft = leastLeft;
    this.cgroup = cgroup;
  }

  protected async run() {
    const left = Math.min(os.freemem(), await this.leftOfLimit());
    if (left < this.leastLeft) throw new Error(`under ${Math.round(this.leastLeft / 2 ** 20)} MB of memory is left`);
  }

  // What's left of the container's limit, in bytes, or Infinity where it has none, or this isn't
  // a container. What Linux keeps of files it has read counts as left, as it gives that up as
  // soon as a program needs it.
  private async leftOfLimit() {
    try {
      const [max, current, stat] = await Promise.all(['memory.max', 'memory.current', 'memory.stat'].map((file) => fs.readFile(path.join(this.cgroup, file), 'utf8')));
      if (max.trim() === 'max') return Infinity;
      const [, files = '0'] = /^inactive_file (\d+)$/m.exec(stat) ?? [];
      return Number(max) - Number(current) + Number(files);
    } catch {
      return Infinity;
    }
  }
}
