// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every process running on Linux (see SystemProcess), read from /proc, as ps
// reads them, since Linux's ps gives CPU time only to the second, too coarse to measure
// over two.
import fs from 'node:fs/promises';
import type { SystemProcess } from '../SystemProcess.main.ts';

export class LinuxProcesses {
  // How many clock ticks a second Linux counts CPU time in, in /proc: USER_HZ, which is
  // 100 on every CPU architecture Electron runs on.
  private static readonly TICKS_PER_SECOND = 100;

  // Where, in a process's stat file, after the brackets around its name, its parent's ID
  // is, its CPU time in user and system mode, in ticks, and when it started, which tells
  // it from a later process given the same ID: the fields from the fourth on, counted from
  // 0 after the brackets (see proc_pid_stat(5)).
  private static readonly PARENT = 1;
  private static readonly USER_TIME = 11;
  private static readonly SYSTEM_TIME = 12;
  private static readonly START_TIME = 19;

  // Every process running now, or null when /proc couldn't be read.
  static async list(): Promise<SystemProcess[] | null> {
    try {
      const names = await fs.readdir('/proc');
      const processes = await Promise.all(names.filter((name) => /^\d+$/.test(name)).map(LinuxProcesses.read));
      return processes.flat();
    } catch {
      return null;
    }
  }

  // The process with the ID pid, from its stat and status files, or none once it has
  // ended.
  private static async read(pid: string): Promise<SystemProcess[]> {
    try {
      const [stat, status] = await Promise.all([fs.readFile(`/proc/${pid}/stat`, 'utf8'), fs.readFile(`/proc/${pid}/status`, 'utf8')]);
      return [LinuxProcesses.parse(stat, status)];
    } catch {
      return [];
    }
  }

  // A process from its stat file (stat), where its name comes in brackets, which may hold
  // spaces and brackets of its own, before the rest, and its status file (status), whose
  // VmRSS line says its resident set, in kB, and which a kernel thread doesn't have.
  static parse(stat: string, status: string): SystemProcess {
    const pid = Number(stat.slice(0, stat.indexOf(' ')));
    const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
    const ticks = Number(fields[LinuxProcesses.USER_TIME]) + Number(fields[LinuxProcesses.SYSTEM_TIME]);
    const residentKb = /^VmRSS:\s+(\d+) kB/m.exec(status)?.[1];
    return {
      pid,
      parentPid: Number(fields[LinuxProcesses.PARENT]),
      key: `${pid}:${fields[LinuxProcesses.START_TIME]}`,
      cpuSeconds: ticks / LinuxProcesses.TICKS_PER_SECOND,
      memory: Number(residentKb ?? 0) * 1024,
    };
  }
}
