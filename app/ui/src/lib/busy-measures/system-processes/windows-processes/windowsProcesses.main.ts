// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every process running on Windows (see SystemProcess). Windows has no ps, so
// PowerShell asks Windows for them, through WMI (Get-CimInstance Win32_Process), and is
// kept running while something reads them (see BusyMeasures and AnsweringProcess), as it
// takes about half a second to start.
import path from 'node:path';
import type { SystemProcess } from '../../SystemProcess.main.ts';
import { AnsweringProcess } from './answeringProcess.main.ts';

// A process as PowerShell writes it (see WindowsProcesses.SCRIPT): its ID, its parent's ID,
// when it started, its CPU time and its working set.
type PowerShellRow = [pid: number, parentPid: number, started: number, cpu: number, memory: number];

export class WindowsProcesses {
  private static readonly POWERSHELL = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');

  // What PowerShell runs: for each line it reads, it answers with a line of JSON, a list
  // of every process running, each a list of its ID, its parent's ID, when it started (a
  // Windows file time, in 100 ns since 1601, or 0 where Windows doesn't say), its CPU time
  // in kernel and user mode, in 100 ns, and its working set, in bytes. When WMI fails, the
  // list is empty. It ends when its input does, as when the app quits. It holds no double
  // quotes, as Node puts it in double quotes on PowerShell's command line.
  private static readonly SCRIPT = [
    "$properties = 'ProcessId', 'ParentProcessId', 'CreationDate', 'KernelModeTime', 'UserModeTime', 'WorkingSetSize'",
    'while ($null -ne [Console]::In.ReadLine()) {',
    '  try {',
    '    $rows = foreach ($p in Get-CimInstance Win32_Process -Property $properties -ErrorAction Stop) {',
    '      $started = 0',
    '      if ($p.CreationDate) { $started = $p.CreationDate.ToFileTimeUtc() }',
    "      '[{0},{1},{2},{3},{4}]' -f [uint64]$p.ProcessId, [uint64]$p.ParentProcessId, $started, ([uint64]$p.KernelModeTime + [uint64]$p.UserModeTime), [uint64]$p.WorkingSetSize",
    '    }',
    "    [Console]::Out.WriteLine('[' + ($rows -join ',') + ']')",
    '  } catch {',
    "    [Console]::Out.WriteLine('[]')",
    '  }',
    '}',
  ].join('\n');

  // How many of Windows' units of CPU time, 100 ns, make a second.
  private static readonly UNITS_PER_SECOND = 10_000_000;

  private static powershell: AnsweringProcess<PowerShellRow[]> | undefined;

  // Every process running now, or null when PowerShell couldn't list them. The first call
  // starts PowerShell, which then runs until stop.
  static async list(): Promise<SystemProcess[] | null> {
    if (!WindowsProcesses.powershell || WindowsProcesses.powershell.hasEnded()) {
      WindowsProcesses.powershell = new AnsweringProcess(WindowsProcesses.POWERSHELL, ['-NoProfile', '-NonInteractive', '-Command', WindowsProcesses.SCRIPT]);
    }
    const rows = await WindowsProcesses.powershell.ask('list');
    return rows && rows.length > 0 ? WindowsProcesses.parse(rows) : null;
  }

  // Ends PowerShell, if it runs, until the next list.
  static stop() {
    WindowsProcesses.powershell?.stop();
    WindowsProcesses.powershell = undefined;
  }

  // The processes as PowerShell wrote them (rows, see SCRIPT), each under the process that
  // started it only while that one still runs: Windows keeps the ID of a process's parent
  // after the parent has ended, when a later process may be given the same ID, so a
  // "parent" that started after its child isn't its parent.
  static parse(rows: PowerShellRow[]): SystemProcess[] {
    const startedAt = new Map(rows.map(([pid, , started]) => [pid, started]));
    return rows.map(([pid, parentPid, started, cpu, memory]) => ({
      pid,
      parentPid: parentPid !== pid && (startedAt.get(parentPid) ?? Infinity) <= started ? parentPid : 0,
      key: `${pid}:${started}`,
      cpuSeconds: cpu / WindowsProcesses.UNITS_PER_SECOND,
      memory,
    }));
  }
}
