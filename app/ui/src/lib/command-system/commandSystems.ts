import type { CommandSystem } from './commandSystem.ts';
import { DesktopSystem } from './desktopSystem.ts';
import { LinuxSystem } from './linuxSystem.ts';

// Every system the command for a remote host is written for (see CommandSystem), and the one
// whose chip's value is a text. Node runs it too, for the tests, and finds our files by their
// paths, with .ts.
export class CommandSystems {
  static readonly LINUX = new LinuxSystem();
  static readonly DESKTOP = new DesktopSystem();
  // In the order they're offered.
  static readonly ALL: readonly CommandSystem[] = [CommandSystems.LINUX, CommandSystems.DESKTOP];

  // The system whose text is text, or Linux for text that's none of theirs.
  static of(text: string) {
    return CommandSystems.ALL.find((system) => system.text === text) ?? CommandSystems.LINUX;
  }
}
