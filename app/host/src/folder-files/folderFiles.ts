// The files of a skill's or a plugin's folder, each as it is: the app reads yours, to copy them to a
// host (see FolderCopy), and the host server writes them there (see CopiesFolder).
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { FolderPaths } from '../folder-paths/folderPaths.ts';
import type { CopiedFile } from '../protocol/interfaces/CopiedFile.ts';
import { Refusal } from '../refusal/refusal.ts';

export class FolderFiles {
  // The most the files may come to, in bytes, as they go to a host in one request, which its
  // host server takes up to 64 MB of (see Connection in src/host-server/connection/).
  private static readonly MAX_BYTES = 20 * 1024 * 1024;

  // What's left out, by name, as it's no part of a skill or a plugin, and would otherwise be copied
  // anew whenever it changes:
  // - git's own folder, or file, of a folder that is a repository;
  // - the .floqix folder of one that's a project too, with its copies, which can hold a token;
  // - what Claude Code keeps in an installed plugin's folder: a file for each session that has the
  //   plugin loaded, in .in_use, and .orphaned_at once another version is installed in its place;
  // - what macOS, Windows and Python leave in a folder that's opened or run.
  private static readonly LEFT_OUT = ['.git', '.floqix', '.in_use', '.orphaned_at', '.DS_Store', 'Thumbs.db', 'desktop.ini', '__pycache__'];

  // The same in the .claude folder of one that's a project too: the worktrees Claude Code makes
  // there, each a copy of the whole project, and your own settings for it, which can hold a token.
  private static readonly LEFT_OUT_OF_CLAUDE = ['worktrees', 'settings.local.json'];

  // The files in folder, and in the folders in it. Rejects when they can't all be copied, with
  // why, rather than have a copy arrive with a part of it missing.
  static async read(folder: string): Promise<CopiedFile[]> {
    const root = await fs.realpath(folder);
    const files: CopiedFile[] = [];
    // One at a time, as a system limits how many files an app has open at once.
    for (const { file } of await FolderFiles.filesIn(root)) files.push(await FolderFiles.readFile(file, root));
    return files;
  }

  // What tells whether any of those files has changed since, as reading them all to find out takes a
  // while: a hash of each one's path, its size, and when it was last written to. Rejects as read does.
  static async stamp(folder: string) {
    const root = await fs.realpath(folder);
    const files = (await FolderFiles.filesIn(root)).toSorted((a, b) => (a.file < b.file ? -1 : 1));
    return createHash('sha256').update(JSON.stringify(files.map(({ file, stats }) => [path.relative(root, file), stats.size, stats.mtimeMs]))).digest('hex');
  }

  // Writes files in folder, which it makes. Refuses them all when one would go outside it.
  static async write(folder: string, files: CopiedFile[]) {
    const outside = files.find((file) => !FolderPaths.isFile(file.path));
    if (outside) throw new Refusal(`A copy can't have a file at ${JSON.stringify(outside.path)}.`);
    await fs.mkdir(folder);
    for (const file of files) await FolderFiles.writeFile(path.join(folder, ...file.path.split('/')), file);
  }

  private static async writeFile(to: string, { data, executable }: CopiedFile) {
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.writeFile(to, Buffer.from(data, 'base64'), { mode: executable ? 0o755 : 0o644 });
  }

  // The file at its path (file), in root. Windows doesn't say which files are programs, so one
  // that starts as a script does counts as one too.
  private static async readFile(file: string, root: string): Promise<CopiedFile> {
    const [data, { mode }] = await Promise.all([fs.readFile(file), fs.stat(file)]);
    const executable = (mode & 0o111) !== 0 || data.subarray(0, 2).toString('latin1') === '#!';
    return { path: path.relative(root, file).split(path.sep).join('/'), data: data.toString('base64'), executable };
  }

  // The path of each file in the folder root, and in the folders in it, with what the system says of it.
  // Rejects when they can't all be copied.
  private static async filesIn(root: string) {
    const files = await Promise.all((await FolderFiles.pathsIn(root, root)).map(async (file) => ({ file, stats: await fs.stat(file) })));
    if (files.reduce((total, { stats }) => total + stats.size, 0) > FolderFiles.MAX_BYTES) throw new Error('Its files come to more than 20 MB, the most Floqix copies.');
    return files;
  }

  // The paths of the files in folder, and in the folders in it. A link to a file in root counts
  // as that file. One that leads out of root, such as to your SSH keys, or to a folder, can't be
  // copied.
  private static async pathsIn(folder: string, root: string): Promise<string[]> {
    const entries = await fs.readdir(folder, { withFileTypes: true });
    const found = await Promise.all(
      entries
        .filter((entry) => !FolderFiles.isLeftOut(entry.name, folder))
        .map(async (entry) => {
          const at = path.join(folder, entry.name);
          if (entry.isDirectory()) return FolderFiles.pathsIn(at, root);
          if (!entry.isSymbolicLink()) return entry.isFile() ? [at] : [];
          if (!(await FolderFiles.leadsToFileIn(at, root))) throw new Error(`It has a link that can't be copied: ${path.relative(root, at)}. Replace the link with what it leads to.`);
          return [at];
        }),
    );
    return found.flat();
  }

  // Whether what's called name in folder is left out.
  private static isLeftOut(name: string, folder: string) {
    return FolderFiles.LEFT_OUT.includes(name) || (path.basename(folder) === '.claude' && FolderFiles.LEFT_OUT_OF_CLAUDE.includes(name));
  }

  // Whether link leads to a file in root.
  private static async leadsToFileIn(link: string, root: string) {
    const target = await fs.realpath(link).catch(() => undefined);
    if (target === undefined || !target.startsWith(root + path.sep)) return false;
    return (await fs.stat(target)).isFile();
  }
}
