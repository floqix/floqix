// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the files of a skill's folder on the local machine, read to copy them to a host
// (see SkillSyncList), each as it is, with the hash that tells whether the host has them
// already.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { SkillFile } from '../../../../../host/src/interfaces/SkillFile.ts';
import { SkillHash } from '../../../../../host/src/skillHash.ts';
import { SkillFolders } from '../../skill-folders/skillFolders.main.ts';

export class SkillCopy {
  // The most a skill's files may come to, in bytes, as they go to the host in one request,
  // which the host server takes up to 64 MB of (see Server in host/src/server/).
  private static readonly MOST_BYTES = 20 * 1024 * 1024;

  // The folders that are never copied: git's own, in a skill that is a repository.
  private static readonly SKIPPED = new Set(['.git']);

  readonly hash: string;
  readonly files: SkillFile[];

  private constructor(hash: string, files: SkillFile[]) {
    this.hash = hash;
    this.files = files;
  }

  // The name of the folder that the skill in folder has on a host: its own.
  static nameOf(folder: string) {
    return path.basename(folder);
  }

  // Reads the skill in folder, or rejects with why it can't be copied, in words for the
  // Skills page.
  static async read(folder: string) {
    const root = await fs.realpath(folder).catch(() => undefined);
    const paths = root === undefined ? [] : await SkillCopy.pathsIn(root, root);
    if (root === undefined || !paths.includes(SkillFolders.SKILL_FILE)) throw new Error("Its folder isn't on your local machine anymore.");
    let size = 0;
    for (const each of paths) size += (await fs.stat(path.join(root, each))).size;
    if (size > SkillCopy.MOST_BYTES) throw new Error('Its files come to more than 20 MB, the most Floqix syncs.');
    const files = await Promise.all(paths.map((each) => SkillCopy.readFile(root, each)));
    const hash = SkillHash.of(files);
    return new SkillCopy(
      hash,
      files.map(({ path: at, data, executable }) => ({ path: at, data: data.toString('base64'), executable })),
    );
  }

  // The file at relative in root. Windows doesn't say which files are programs, so one that
  // starts as a script does counts as one too.
  private static async readFile(root: string, relative: string) {
    const file = path.join(root, relative);
    const [data, { mode }] = await Promise.all([fs.readFile(file), fs.stat(file)]);
    return { path: relative.split(path.sep).join('/'), data, executable: (mode & 0o111) !== 0 || data.subarray(0, 2).toString('latin1') === '#!' };
  }

  // The files in folder, and in the folders in it, by their paths in root. A link to a file
  // in root counts as that file; one that leads out of root, or to a folder, can't be
  // copied, so the skill can't be either, rather than arrive with a part of it missing.
  private static async pathsIn(folder: string, root: string): Promise<string[]> {
    const entries = await fs.readdir(folder, { withFileTypes: true });
    const found = await Promise.all(
      entries.map(async (entry) => {
        const at = path.join(folder, entry.name);
        const relative = path.relative(root, at);
        if (entry.isDirectory()) return SkillCopy.SKIPPED.has(entry.name) ? [] : SkillCopy.pathsIn(at, root);
        if (entry.isSymbolicLink() && !(await SkillCopy.isFileIn(at, root))) throw new Error(`${relative} is a link that can't be copied. Put the file itself in its place.`);
        return entry.isFile() || entry.isSymbolicLink() ? [relative] : [];
      }),
    );
    return found.flat();
  }

  // Whether the link at leads to a file in root.
  private static async isFileIn(at: string, root: string) {
    const target = await fs.realpath(at).catch(() => undefined);
    if (target === undefined || !target.startsWith(root + path.sep)) return false;
    return (await fs.stat(target)).isFile();
  }
}
