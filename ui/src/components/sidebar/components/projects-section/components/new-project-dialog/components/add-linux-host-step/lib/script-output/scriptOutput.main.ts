// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what a script prints as it runs on a Linux host (see setup.sh in host/linux/, at
// the repository's root, for the format), parsed a line at a time as it comes. Each command
// the script runs and each line that prints go to listener, as does how much of a download
// has come. The values the script gives the app, by name, are kept here (told), and go to
// listener too, and so is the last line of its errors, which says why when it fails.
import { stripVTControlCharacters } from 'node:util';
import type { LinuxSetupOutputLine } from '../../../../../../../../../../lib/bridge.ts';
import type { ScriptListener } from '../interfaces/ScriptListener.main.ts';
import { TextLines } from './textLines.main.ts';

export class ScriptOutput {
  // A command the script ran, and a value it gives the app: its name, then the value, if it
  // has one.
  private static readonly COMMAND = /^floqix\$ (.+)$/;
  private static readonly TOLD = /^floqix: (\S+) ?(.*)$/;

  // The progress bar curl prints during a download, "#####     12.4%", and the one it prints
  // before it knows the size, "#=O=#".
  private static readonly DOWNLOADED = /^[#\s]*(\d+(?:\.\d+)?)%$/;
  private static readonly SIZE_UNKNOWN = /^[#=O\s-]*[#=][#=O\s-]*$/;

  private readonly listener: ScriptListener | undefined;
  private readonly printed = new TextLines();
  private readonly errors = new TextLines();
  private readonly values = new Map<string, string>();
  private lastErrorLine = '';

  // What a script prints, for listener to hear of as it comes, or without one, only for the
  // values it gives the app.
  constructor(listener?: ScriptListener) {
    this.listener = listener;
  }

  // The script printed text to its standard output.
  readonly print = (text: string) => {
    for (const line of this.printed.read(text)) this.takePrinted(line);
  };

  // The script printed text to its standard error.
  readonly printError = (text: string) => {
    for (const line of this.errors.read(text)) this.takeError(line);
  };

  // The script has ended, so nothing more will come.
  end() {
    for (const line of this.printed.end()) this.takePrinted(line);
    for (const line of this.errors.end()) this.takeError(line);
  }

  // The value the script gave the app by the name name, which is empty for a name alone, or
  // undefined when it gave none.
  told(name: string) {
    return this.values.get(name);
  }

  // The last line of the script's errors, or an empty one when it had none.
  lastError() {
    return this.lastErrorLine;
  }

  private takePrinted(line: string) {
    const [, name, value = ''] = ScriptOutput.TOLD.exec(line) ?? [];
    if (name !== undefined) {
      this.values.set(name, value);
      this.listener?.onTold(name, value);
      return;
    }
    const [, command] = ScriptOutput.COMMAND.exec(line) ?? [];
    if (command === undefined) this.say('output', line);
    else this.say('command', command);
  }

  private takeError(line: string) {
    if (ScriptOutput.SIZE_UNKNOWN.test(line)) return;
    const [, percent] = ScriptOutput.DOWNLOADED.exec(line) ?? [];
    if (percent !== undefined) {
      this.listener?.onDownloaded(Number(percent) / 100);
      return;
    }
    this.lastErrorLine = ScriptOutput.plain(line) || this.lastErrorLine;
    this.say('output', line);
  }

  // Hands line on, unless it's empty.
  private say(kind: LinuxSetupOutputLine['kind'], line: string) {
    const text = ScriptOutput.plain(line);
    if (text) this.listener?.onLine({ kind, text });
  }

  // line without the escape codes that colour it in a terminal, and the spaces at its end.
  private static plain(line: string) {
    return stripVTControlCharacters(line).trimEnd();
  }
}
