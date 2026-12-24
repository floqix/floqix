// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how busy each claude the app started was, with everything still running under
// it (see ClaudeProcessReading), from one reading of the computer's processes to the next
// (see SystemProcesses), as Task Manager counts the processes under an app. As the user
// asked, what runs apart from a claude isn't counted: a process whose parent has ended,
// such as a server left running by a command that has ended, and one another program
// runs for it, such as a page opened in the browser or a Docker container.
import type { ClaudeProcessReading } from '../../bridge.ts';
import type { SystemProcess } from '../SystemProcess.main.ts';
import { ProcessTree } from './processTree.main.ts';

export class ClaudeProcessMeasures {
  // The last reading: when it was taken (a Date.now() time), and the CPU time each process
  // had used by then, in seconds, by its key (see SystemProcess).
  private last: { at: number; cpuSeconds: Map<string, number> } | undefined;

  // Each claude (claudes, their process IDs) with what runs under it, as of a reading of
  // the computer's processes (processes, taken at at, a Date.now() time), on a computer
  // with cores cores: how many processes, how busy they were since the last reading, and
  // the memory they hold. A claude that has ended is left out. Null on the first reading,
  // which starts measuring.
  measure(processes: SystemProcess[], at: number, claudes: number[], cores: number): ClaudeProcessReading[] | null {
    const last = this.last;
    this.last = { at, cpuSeconds: new Map(processes.map((each) => [each.key, each.cpuSeconds])) };
    if (!last || at <= last.at) return null;
    const tree = new ProcessTree(processes);
    const seconds = (at - last.at) / 1_000;
    return claudes
      .map((pid) => tree.under(pid))
      .filter((under) => under.length > 0)
      .map((under) => ClaudeProcessMeasures.reading(under, last.cpuSeconds, seconds * Math.max(1, cores)));
  }

  // Whether it has a reading from since or later (a Date.now() time), which the next
  // measures from.
  hasReadingSince(since: number) {
    return this.last !== undefined && this.last.at >= since;
  }

  // Forgets the last reading, so that the next one starts measuring again.
  forget() {
    this.last = undefined;
  }

  // A claude's reading, from it and the processes under it (under, its own first), the
  // CPU time each process had used by the last reading, by its key (lastCpu), and the CPU
  // time the whole computer had since then, all its cores', in seconds (computerSeconds).
  private static reading(under: SystemProcess[], lastCpu: Map<string, number>, computerSeconds: number): ClaudeProcessReading {
    const used = under.reduce((sum, each) => sum + ClaudeProcessMeasures.usedSince(each, lastCpu), 0);
    return {
      pid: under[0].pid,
      processes: under.length,
      cpu: (100 * used) / computerSeconds,
      memory: under.reduce((sum, each) => sum + each.memory, 0),
    };
  }

  // The CPU time a process used since the last reading, in seconds, from what each process
  // had used by then, by its key (lastCpu): all of it for a process that started since.
  private static usedSince(listed: SystemProcess, lastCpu: Map<string, number>) {
    return Math.max(0, listed.cpuSeconds - (lastCpu.get(listed.key) ?? 0));
  }
}
