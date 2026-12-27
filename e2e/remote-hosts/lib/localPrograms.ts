import fs from 'node:fs';
import path from 'node:path';
import type { AppFolders } from '../../lib/app-folders/appFolders.ts';

// The programs that are installed on the local machine, as the app finds them: the runner's
// own but for claude, as links in a folder of the test's, which is the app's whole PATH. So a
// test can uninstall one, such as ssh, or install one of its own in its place.
export class LocalPrograms {
  // The folder.
  readonly folder: string;
  // Where each of the runner's own is, by its name.
  private readonly files = LocalPrograms.installed();

  constructor(folders: AppFolders) {
    this.folder = folders.folder('programs');
    for (const name of this.files.keys()) this.reinstall(name);
  }

  // Where the runner's own program called name is.
  fileOf(name: string) {
    const file = this.files.get(name);
    if (file === undefined) throw new Error(`The runner has no program called ${name}.`);
    return file;
  }

  uninstall(name: string) {
    fs.rmSync(path.join(this.folder, name));
  }

  // Installs the runner's own program called name.
  reinstall(name: string) {
    fs.symlinkSync(this.fileOf(name), path.join(this.folder, name));
  }

  // Installs a program called name that runs script, a shell's, in place of the runner's own,
  // if that's there: its link goes first, as writing to it would change the runner's own.
  install(name: string, script: string) {
    const file = path.join(this.folder, name);
    fs.rmSync(file, { force: true });
    fs.writeFileSync(file, `#!/bin/sh\n${script}\n`, { mode: 0o755 });
  }

  // The file of each program on the runner's PATH, by its name: the first of that name, as a
  // shell takes it.
  private static installed() {
    const files = new Map<string, string>();
    const folders = (process.env.PATH ?? '').split(path.delimiter).filter((folder) => fs.existsSync(folder));
    for (const folder of folders) {
      for (const name of fs.readdirSync(folder)) if (!files.has(name)) files.set(name, path.join(folder, name));
    }
    files.delete('claude');
    return files;
  }
}
