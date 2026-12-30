// The processes the Performance page lists, the app's own and each claude it started, from
// what the main process measured (see PerformanceReading in src/lib/bridge.ts), and how
// busy they are in all. It imports by path, as performanceStats.ts does, for its test.
import type { ClaudeProcessReading, PerformanceReading, ProcessReading } from '../../../lib/bridge.ts';
import type { ProcessRow } from './interfaces/ProcessRow.ts';

export class ProcessRows {
  // The rows of the Performance page's table of processes, as of a reading (see
  // ProcessRow): the app's own processes, in order (see processesInOrder), then each
  // claude it started, with what runs under it, the one that holds the most memory first.
  static processRows(reading: PerformanceReading): ProcessRow[] {
    const own = ProcessRows.processesInOrder(reading.processes, reading.page).map((process) => ({
      key: String(process.pid),
      name: ProcessRows.processName(process, reading.page),
      detail: `PID ${process.pid}`,
      cpu: process.cpu,
      memory: process.memory,
    }));
    const claudes = (reading.claude ?? []).toSorted((a, b) => b.memory - a.memory).map((claude) => ({
      key: String(claude.pid),
      name: 'claude',
      detail: ProcessRows.claudeDetail(claude),
      cpu: claude.cpu,
      memory: claude.memory,
    }));
    return [...own, ...claudes];
  }

  // How busy the app was in all, as of a reading, as a share of the whole system, in
  // percent: what its own processes and each claude it started, with what runs under it,
  // used of it (see PerformanceReading), added up, so it matches the figure the system's
  // own task manager gives for the app. Where the claude processes couldn't be measured,
  // its own alone.
  static appCpu(reading: PerformanceReading) {
    return [...reading.processes, ...(reading.claude ?? [])].reduce((sum, process) => sum + process.cpu, 0);
  }

  // What a process is, as the Performance page names it: the main process, a renderer
  // process, with the page's own told from any other, the GPU process, or what Electron
  // calls it. pagePid is the ID of the page's own renderer process.
  static processName(process: ProcessReading, pagePid: number) {
    if (process.type === 'Browser') return 'Main process';
    if (process.pid === pagePid) return 'Renderer process';
    if (process.type === 'GPU') return 'GPU process';
    if (process.type === 'Tab') return 'Another renderer process';
    return process.name || process.type;
  }

  // The app's processes in the order the Performance page lists them: the main process,
  // the page's renderer process (pagePid is its ID) and the GPU process first, then the
  // rest, the one that holds the most memory first.
  static processesInOrder(processes: ProcessReading[], pagePid: number) {
    const rank = (process: ProcessReading) =>
      process.type === 'Browser' ? 0 : process.pid === pagePid ? 1 : process.type === 'GPU' ? 2 : 3;
    return processes.toSorted((a, b) => rank(a) - rank(b) || b.memory - a.memory);
  }

  // What the table of processes writes under a claude's name: its process ID, and how
  // many child processes it has, theirs too, when it has any.
  private static claudeDetail({ pid, processes }: ClaudeProcessReading) {
    const under = processes - 1;
    if (under === 0) return `PID ${pid}`;
    return `PID ${pid}, with ${under} child ${under === 1 ? 'process' : 'processes'}`;
  }
}
