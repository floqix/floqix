import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { ProcessGroup } from '@/pages/session-hardware-review/lib/interfaces/ProcessGroup';
import type { SessionProcess } from '@/pages/session-hardware-review/lib/interfaces/SessionProcess';
import { SimulatedMachine } from '@/pages/session-hardware-review/lib/simulatedMachine';
import { Loads } from './loads';

// The processes of a program, on as few lines as say who takes what. Those alike share
// one, such as a test run's workers, which all run the same program for the same thing.
// So do those that only help it run, such as the shell a command runs in, the shell's
// console and npx: of the six processes that one command came to on Windows, only two did
// any work.
export class ProcessGroups {
  // The most that a process which only helps ever takes: under 1% of the machine's CPU,
  // and 50 MB. It's the most it took that counts, so a line doesn't come and go.
  private static readonly HELPS: Load = { cpu: 1, memory: 50 * SimulatedMachine.MB };

  // Whether a process only helps the rest of its program run (see above).
  static helps(process: SessionProcess) {
    const peak = Loads.peak(process.history);
    return peak.cpu < ProcessGroups.HELPS.cpu && peak.memory < ProcessGroups.HELPS.memory;
  }

  // processes in groups, a group for each program and what it's there for, in the order
  // each first comes, then one for those that only help, when there are several, with what
  // they took so many readings back (back), or now.
  static of(processes: readonly SessionProcess[], back?: number): ProcessGroup[] {
    const read = processes.map((process) => ({ process, load: Loads.at(process.history, back) }));
    const helping = read.filter(({ process }) => ProcessGroups.helps(process));
    const folded = helping.length > 1 ? helping : [];
    const alike = Map.groupBy(
      read.filter((member) => !folded.includes(member)),
      ({ process }) => `${process.name} ${process.detail}`,
    );
    const groups: ProcessGroup[] = [...alike].map(([key, members]) => ({
      key,
      name: members[0].process.name,
      detail: members[0].process.detail,
      load: Loads.sum(members.map((member) => member.load)),
      processes: members,
    }));
    if (folded.length > 0) groups.push({ key: 'helping', load: Loads.sum(folded.map((member) => member.load)), processes: folded });
    return groups;
  }
}
