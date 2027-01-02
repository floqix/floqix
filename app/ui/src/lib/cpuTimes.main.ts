// Runs in the main process (see the top of main.ts): how much time the system's cores have spent
// idle, and in all, since the system started, as of when it's made. From one to the next is how
// busy the system was between them.
import os from 'node:os';

export class CpuTimes {
  private readonly idle: number;
  private readonly total: number;

  constructor() {
    const cores = os.cpus();
    this.idle = cores.reduce((sum, { times }) => sum + times.idle, 0);
    this.total = cores.reduce((sum, { times }) => sum + (times.user + times.nice + times.sys + times.idle + times.irq), 0);
  }

  // How busy the system's cores were since earlier, in percent of all of them, or nothing when
  // they've spent no time since.
  busySince(earlier: CpuTimes) {
    if (this.total <= earlier.total) return undefined;
    return 100 * (1 - (this.idle - earlier.idle) / (this.total - earlier.total));
  }
}
