// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the app runs from the repository's host folder: the host server, as its
// local backend (see LocalBackend), and what it copies to a Linux host and runs there as it
// sets it up (see LinuxSetup), which its installers carry too (see
// extraResources in electron-builder.ts): the scripts in linux/, each run there as one
// command, and the host server itself, which one of them reads on its stdin (see "On a
// Linux host" in host/CLAUDE.md, at the repository's root). A checkout on Windows has
// Windows' line endings, which a shell on Linux would read as part of each command, so they
// go with Linux's.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { SetupScript } from './interfaces/SetupScript.main.ts';

// The scripts, by the names of their files in linux/, without .sh.
export type ScriptName = 'pairing' | 'system' | 'node' | 'server' | 'claude' | 'service' | 'log';

export class HostFiles {
  // The script that every other one starts with.
  private static readonly PRELUDE = 'setup';

  // What the host server is made of, in the folder: files, and folders with all in them but
  // the tests.
  private static readonly SERVER = ['package.json', 'linux', 'src'];

  private readonly folder: string;

  // The files in folder, the host folder (see folderOf).
  constructor(folder: string) {
    this.folder = folder;
  }

  // Where the host folder is, given the app's own (appPath, as Electron's app.getAppPath()
  // gives it): beside it, both in the repository and in an installed copy, whose appPath is
  // the archive the app is packed in.
  static folderOf(appPath: string) {
    return path.join(path.dirname(appPath), 'host');
  }

  // The script named name, for a host to run with the variables in values, by their names,
  // and input on its stdin. Each value is the app's own, such as a version, with nothing in
  // it that a shell would interpret.
  script(name: ScriptName, values: Record<string, string> = {}, input = ''): SetupScript {
    const variables = Object.entries(values).map(([variable, value]) => `${variable}='${value}'`);
    return { name, command: [this.read(`linux/${HostFiles.PRELUDE}.sh`), ...variables, this.read(`linux/${name}.sh`)].join('\n'), input };
  }

  // The script that installs the host server there, with its files: the text of each, by its
  // path. A hash of them all identifies them, so it can tell whether they're there already.
  serverScript(): SetupScript {
    const input = this.server();
    return this.script('server', { build: HostFiles.hashOf(input) }, input);
  }

  // The file that runs the host server (see host/src/main.ts).
  program() {
    return path.join(this.folder, 'src', 'main.ts');
  }

  // A hash that identifies the host server's files, as they are now.
  build() {
    return HostFiles.hashOf(this.server());
  }

  // The host server's files: the text of each, by its path, as JSON.
  private server() {
    return JSON.stringify(Object.fromEntries(HostFiles.SERVER.flatMap((name) => this.filesAt(name)).map((name) => [name, this.read(name)])));
  }

  private static hashOf(text: string) {
    return crypto.createHash('sha256').update(text).digest('hex');
  }

  // The file at name, or when it's a folder, those in it, but for the tests, each by its
  // path from the host folder, with forward slashes, in the same order everywhere.
  private filesAt(name: string): string[] {
    if (!fs.statSync(path.join(this.folder, name)).isDirectory()) return name.endsWith('.test.ts') ? [] : [name];
    return fs
      .readdirSync(path.join(this.folder, name))
      .sort()
      .flatMap((each) => this.filesAt(`${name}/${each}`));
  }

  private read(name: string) {
    return fs.readFileSync(path.join(this.folder, name), 'utf8').replaceAll('\r\n', '\n');
  }
}
