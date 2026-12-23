// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the processes running on the computer (see SystemProcess) as a tree, each
// under the process that started it while that one still runs, to find what runs under
// a process.
import type { SystemProcess } from '../SystemProcess.main.ts';

export class ProcessTree {
  private readonly byPid: Map<number, SystemProcess>;
  // The processes each process started, by its ID.
  private readonly started: Map<number, SystemProcess[]>;

  constructor(processes: SystemProcess[]) {
    this.byPid = new Map(processes.map((each) => [each.pid, each]));
    this.started = Map.groupBy(
      processes.filter((each) => each.parentPid !== each.pid),
      (each) => each.parentPid,
    );
  }

  // The process with the ID pid and every process running under it: those it started,
  // those they started, and so on. Its own comes first. None when it isn't running.
  under(pid: number): SystemProcess[] {
    const root = this.byPid.get(pid);
    if (!root) return [];
    // A set's for…of also visits what's added to it as it goes, so this walks down the
    // tree, a level at a time, each process once.
    const found = new Set([root]);
    for (const each of found) {
      for (const child of this.started.get(each.pid) ?? []) found.add(child);
    }
    return [...found];
  }
}
