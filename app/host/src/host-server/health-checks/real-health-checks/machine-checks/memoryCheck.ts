// Whether there's memory left for claude: what Linux says is available, or what's left of the
// container's own limit, where it has one. Only Linux says either, so it isn't checked on the
// local machine, which may run Windows or macOS.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { HealthCheckResult } from '../../../../protocol/interfaces/HealthCheckResult.ts';
import { HealthCheck } from '../healthCheck.ts';

export class MemoryCheck extends HealthCheck {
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

  // Finds how much is available of the machine's memory, or of the container's limit when less is
  // left of that.
  async run(): Promise<HealthCheckResult[]> {
    const machine = { available: os.freemem(), total: os.totalmem() };
    const container = await this.containerMemory();
    const { available, total } = container && container.available < machine.available ? container : machine;
    const result = { check: 'memory', available, total } as const;
    if (available >= this.leastLeft) return [result];
    return [{ ...result, problem: 'low-memory', why: `under ${Math.round(this.leastLeft / 2 ** 20)} MB of memory is left` }];
  }

  // The container's limit, and how much of it is left, in bytes, or undefined where it has none,
  // or this isn't a container. What Linux keeps of files it has read counts as left, as it gives
  // that up as soon as a program needs it.
  private async containerMemory() {
    try {
      const [max, current, stat] = await Promise.all(['memory.max', 'memory.current', 'memory.stat'].map((file) => fs.readFile(path.join(this.cgroup, file), 'utf8')));
      if (max.trim() === 'max') return undefined;
      const [, files = '0'] = /^inactive_file (\d+)$/m.exec(stat) ?? [];
      return { available: Math.max(0, Number(max) - Number(current) + Number(files)), total: Number(max) };
    } catch {
      return undefined;
    }
  }
}
