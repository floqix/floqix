import type { LinuxSetupOutputLine } from '../../../../../../../../../../lib/bridge.ts';

// What hears of what a script on a Linux host prints, as it comes (see ScriptOutput).
export interface ScriptListener {
  // A command the script ran, or a line that something it ran printed.
  onLine(line: LinuxSetupOutputLine): void;
  // How much of a download has come, from 0 to 1.
  onDownloaded(part: number): void;
  // A value the script gives the app, by its name, which may be empty.
  onTold(name: string, value: string): void;
}
