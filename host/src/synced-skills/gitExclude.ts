// Keeps a project's sync folder (see SyncedSkills) out of git, so that it never shows in
// git status or gets committed with the project: a line in the repository's own
// info/exclude, which is on this host alone, where a .gitignore would be a change to the
// project. Every worktree of the repository goes by it.
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

export class GitExclude {
  private static readonly run = promisify(execFile);

  // Has git ignore each folder called name in the repository that folder is in. Does
  // nothing where folder is in none, or there's no git.
  static async add(folder: string, name: string) {
    const file = await GitExclude.fileFor(folder);
    if (!file) return;
    const line = `${name}/`;
    const text = await fs.readFile(file, 'utf8').catch(() => '');
    if (text.split(/\r?\n/).includes(line)) return;
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.appendFile(file, `${text === '' || text.endsWith('\n') ? '' : '\n'}${line}\n`);
  }

  // The info/exclude of the repository that folder is in, or undefined.
  private static async fileFor(folder: string) {
    try {
      const { stdout } = await GitExclude.run('git', ['rev-parse', '--git-path', 'info/exclude'], { cwd: folder, windowsHide: true });
      return path.resolve(folder, stdout.trim());
    } catch {
      return undefined;
    }
  }
}
