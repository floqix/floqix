// The skills that the app has copied from the local machine into a project's folder on this
// host, for Claude to have in every session there: in the project's sync folder, FOLDER, at
// its root, as the user asked. claude loads skills from .claude/skills in a folder it's
// started with as an extra directory (--add-dir), and not from that folder itself, so the
// skills are there in the sync folder, a folder each. The app starts each claude in the
// project with the sync folder (see TabClaude in the app).
//
// The app says what's to be there, and asks what is (list), as anything can change it
// meanwhile, such as git clean or Claude. A skill there that the app never copied, such as
// one from the app on another machine, stays.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { SkillFile } from '../interfaces/SkillFile.ts';
import type { SyncedSkill } from '../interfaces/SyncedSkill.ts';
import { PathInFolder } from '../pathInFolder.ts';
import { Refusal } from '../refusal.ts';
import { SkillHash } from '../skillHash.ts';
import { GitExclude } from './gitExclude.ts';
import { SkillNames } from './skillNames.ts';
import { SyncFolder } from './syncFolder.ts';

export class SyncedSkills {
  // The sync folder's name.
  static readonly FOLDER = SyncFolder.NAME;

  // The skills in the sync folder of the project in folder, A to Z.
  static async list(folder: string): Promise<SyncedSkill[]> {
    const syncFolder = new SyncFolder(folder);
    await syncFolder.checkProject();
    await syncFolder.checkNoLinks();
    const entries = await fs.readdir(syncFolder.skills, { withFileTypes: true }).catch(() => []);
    const names = entries.filter((entry) => entry.isDirectory() && SkillNames.isName(entry.name)).map((entry) => entry.name);
    return Promise.all(names.sort().map(async (name) => ({ name, hash: SkillHash.of(await SyncedSkills.filesIn(path.join(syncFolder.skills, name))) })));
  }

  // Puts a skill (name, with its files) in the sync folder of the project in folder, in
  // place of any skill there by that name. It's written beside it first, so claude never
  // finds half of one.
  static async write(folder: string, name: string, files: SkillFile[]) {
    SkillNames.checkName(name);
    for (const file of files) PathInFolder.check(file.path);
    const syncFolder = new SyncFolder(folder);
    await syncFolder.checkProject();
    await syncFolder.checkNoLinks();
    const partial = path.join(syncFolder.root, `.partial-${crypto.randomUUID()}`);
    try {
      await fs.mkdir(syncFolder.skills, { recursive: true });
      await GitExclude.add(folder, SyncFolder.NAME).catch(() => {});
      await fs.mkdir(partial);
      for (const file of files) await SyncedSkills.writeFile(path.join(partial, ...file.path.split('/')), file);
      await fs.rm(path.join(syncFolder.skills, name), { recursive: true, force: true });
      await fs.rename(partial, path.join(syncFolder.skills, name));
    } catch (error) {
      throw SyncedSkills.explained(error, folder);
    } finally {
      await fs.rm(partial, { recursive: true, force: true }).catch(() => {});
    }
  }

  // Deletes the skill called name from the sync folder of the project in folder, and the
  // sync folder with its last skill. A project or a skill that's gone already is fine.
  static async remove(folder: string, name: string) {
    SkillNames.checkName(name);
    const syncFolder = new SyncFolder(folder);
    await syncFolder.checkNoLinks();
    try {
      await fs.rm(path.join(syncFolder.skills, name), { recursive: true, force: true });
    } catch (error) {
      throw SyncedSkills.explained(error, folder);
    }
    await syncFolder.removeIfEmpty();
  }

  private static async writeFile(to: string, file: SkillFile) {
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.writeFile(to, Buffer.from(file.data, 'base64'), { mode: file.executable ? 0o755 : 0o644 });
  }

  // The files in the skill's folder at root, and in the folders in it. A link isn't one, as
  // the app copies none.
  private static async filesIn(root: string) {
    const entries = await fs.readdir(root, { recursive: true, withFileTypes: true });
    return Promise.all(
      entries
        .filter((entry) => entry.isFile())
        .map(async (entry) => {
          const file = path.join(entry.parentPath, entry.name);
          return { path: path.relative(root, file).split(path.sep).join('/'), data: await fs.readFile(file) };
        }),
    );
  }

  // error, or in place of one that says the project's folder can't be written, one that
  // says so in words.
  private static explained(error: unknown, folder: string) {
    const code = error instanceof Error && 'code' in error ? error.code : undefined;
    if (code === 'EACCES' || code === 'EPERM' || code === 'EROFS') return new Refusal(`The user ${os.userInfo().username} can't write in ${folder}.`);
    if (code === 'ENOSPC') return new Refusal("There's no space left on the disk there.");
    return error;
  }
}
