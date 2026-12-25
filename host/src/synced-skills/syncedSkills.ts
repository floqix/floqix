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
import { Refusal } from '../refusal.ts';
import { SkillHash } from '../skillHash.ts';
import { GitExclude } from './gitExclude.ts';

export class SyncedSkills {
  // The sync folder's name.
  static readonly FOLDER = 'floqix_skill_sync';

  // The skills in the sync folder of the project in folder, A to Z.
  static async list(folder: string): Promise<SyncedSkill[]> {
    await SyncedSkills.checkProject(folder);
    const skills = SyncedSkills.skillsFolder(folder);
    await SyncedSkills.checkNoLinks(folder);
    const entries = await fs.readdir(skills, { withFileTypes: true }).catch(() => []);
    const names = entries.filter((entry) => entry.isDirectory() && SyncedSkills.isName(entry.name)).map((entry) => entry.name);
    return Promise.all(names.sort().map(async (name) => ({ name, hash: SkillHash.of(await SyncedSkills.filesIn(path.join(skills, name))) })));
  }

  // Puts a skill (name, with its files) in the sync folder of the project in folder, in
  // place of any skill there by that name. It's written beside it first, so claude never
  // finds half of one.
  static async write(folder: string, name: string, files: SkillFile[]) {
    SyncedSkills.checkName(name);
    for (const file of files) SyncedSkills.checkPath(file.path);
    await SyncedSkills.checkProject(folder);
    await SyncedSkills.checkNoLinks(folder);
    const skills = SyncedSkills.skillsFolder(folder);
    const partial = path.join(folder, SyncedSkills.FOLDER, `.partial-${crypto.randomUUID()}`);
    try {
      await fs.mkdir(skills, { recursive: true });
      await GitExclude.add(folder, SyncedSkills.FOLDER).catch(() => {});
      await fs.mkdir(partial);
      for (const file of files) await SyncedSkills.writeFile(path.join(partial, ...file.path.split('/')), file);
      await fs.rm(path.join(skills, name), { recursive: true, force: true });
      await fs.rename(partial, path.join(skills, name));
    } catch (error) {
      throw SyncedSkills.explained(error, folder);
    } finally {
      await fs.rm(partial, { recursive: true, force: true }).catch(() => {});
    }
  }

  // Deletes the skill called name from the sync folder of the project in folder, and the
  // sync folder with its last skill. A project or a skill that's gone already is fine.
  static async remove(folder: string, name: string) {
    SyncedSkills.checkName(name);
    await SyncedSkills.checkNoLinks(folder);
    const skills = SyncedSkills.skillsFolder(folder);
    try {
      await fs.rm(path.join(skills, name), { recursive: true, force: true });
    } catch (error) {
      throw SyncedSkills.explained(error, folder);
    }
    // Each goes only once it's empty, so nothing else that's there does.
    for (const each of [skills, path.dirname(skills), path.join(folder, SyncedSkills.FOLDER)]) {
      try {
        await fs.rmdir(each);
      } catch {
        return;
      }
    }
  }

  // Where claude looks for skills in the sync folder of the project in folder.
  private static skillsFolder(folder: string) {
    return path.join(folder, SyncedSkills.FOLDER, '.claude', 'skills');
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

  // Whether name can be a skill's folder: one part of a path, that isn't hidden.
  private static isName(name: string) {
    return name !== '' && !name.startsWith('.') && !/[\\/\0]/.test(name);
  }

  private static checkName(name: string) {
    if (!SyncedSkills.isName(name)) throw new Refusal(`A skill's folder can't be called ${JSON.stringify(name)}.`);
  }

  // Refuses the path of a file that would be written outside its skill's folder.
  private static checkPath(file: string) {
    const parts = file.split('/');
    if (/[\\\0]/.test(file) || parts.some((part) => part === '' || part === '.' || part === '..')) {
      throw new Refusal(`A skill's file can't be at ${JSON.stringify(file)}.`);
    }
  }

  // Refuses a project whose folder isn't there, rather than make it one.
  private static async checkProject(folder: string) {
    const found = await fs.stat(folder).catch(() => undefined);
    if (!found?.isDirectory()) throw new Refusal(`There's no folder at ${folder}.`);
  }

  // Refuses a sync folder that a link leads out of the project, as a repository cloned from
  // elsewhere could have one, which would have the app write or delete files anywhere.
  private static async checkNoLinks(folder: string) {
    const skills = SyncedSkills.skillsFolder(folder);
    for (const each of [path.join(folder, SyncedSkills.FOLDER), path.dirname(skills), skills]) {
      const found = await fs.lstat(each).catch(() => undefined);
      if (found?.isSymbolicLink()) throw new Refusal(`${each} is a link, so nothing is synced there.`);
    }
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
