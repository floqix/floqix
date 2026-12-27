// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every process running on macOS (see SystemProcess), as its ps lists them,
// with their CPU time to a hundredth of a second.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { SystemProcess } from '../SystemProcess.main.ts';

export class MacProcesses {
  // What ps writes for each process, on a line of its own, without column headers: its
  // ID, its parent's ID (1, launchd's, once the process that started it has ended), its
  // CPU time, user and system, its resident set, in KB, and when it started, which tells
  // it from a later process given the same ID, last, as it's written with spaces.
  private static readonly COLUMNS = 'pid=,ppid=,time=,rss=,lstart=';

  // Room for what ps writes, a line for each process, in bytes.
  private static readonly OUTPUT_BYTES = 16 * 1024 * 1024;

  // Every process running now, or nothing when ps couldn't list them.
  static async list() {
    try {
      const { stdout } = await promisify(execFile)('ps', ['-A', '-o', MacProcesses.COLUMNS], { maxBuffer: MacProcesses.OUTPUT_BYTES });
      return MacProcesses.parse(stdout);
    } catch {
      return undefined;
    }
  }

  // The processes in what ps wrote (output, see COLUMNS), leaving out any line that
  // doesn't read as one.
  static parse(output: string): SystemProcess[] {
    return output.split('\n').flatMap((line) => {
      const [pid, parentPid, time, rss, ...started] = line.trim().split(/\s+/);
      const listed = {
        pid: Number(pid),
        parentPid: Number(parentPid),
        key: `${pid}:${started.join(' ')}`,
        cpuSeconds: MacProcesses.seconds(time ?? ''),
        memory: Number(rss) * 1024,
      };
      const numbers = [listed.pid, listed.parentPid, listed.cpuSeconds, listed.memory];
      return started.length > 0 && numbers.every(Number.isFinite) ? [listed] : [];
    });
  }

  // A CPU time as ps writes it, minutes and seconds to a hundredth, after hours and days
  // when it has them, such as '1:02.50', '3:01:02.50' or '2-03:01:02', in seconds.
  private static seconds(time: string) {
    const [days, clock] = time.includes('-') ? time.split('-') : ['0', time];
    return Number(days) * 86_400 + clock.split(':').reduce((total, part) => total * 60 + Number(part), 0);
  }
}
