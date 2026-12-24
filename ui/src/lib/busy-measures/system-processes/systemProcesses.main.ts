// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every process running on the computer (see SystemProcess), for the
// Performance page to measure each claude the app started, with everything running under
// it (see ClaudeProcessMeasures). Node can't read another process's CPU time or memory,
// so, as the user agreed, each system's own tool reads them, and nothing else branches on
// the system:
// - Windows has no ps, so PowerShell asks Windows for them, through WMI, and is kept
//   running while the page reads (see WindowsProcesses).
// - macOS's ps lists them (see MacProcesses).
// - Linux's ps gives CPU time only to the second, too coarse to measure over two, so
//   they're read from /proc, as ps reads them (see LinuxProcesses).
import type { SystemProcess } from '../SystemProcess.main.ts';
import { LinuxProcesses } from './linuxProcesses.main.ts';
import { MacProcesses } from './macProcesses.main.ts';
import { WindowsProcesses } from './windows-processes/windowsProcesses.main.ts';

export class SystemProcesses {
  // Every process running now, or null when the system's tool couldn't list them.
  static list(): Promise<SystemProcess[] | null> {
    if (process.platform === 'win32') return WindowsProcesses.list();
    if (process.platform === 'darwin') return MacProcesses.list();
    return LinuxProcesses.list();
  }

  // Stops what lists them, where it keeps running between lists, as PowerShell does on
  // Windows, until the next list.
  static stop() {
    WindowsProcesses.stop();
  }
}
