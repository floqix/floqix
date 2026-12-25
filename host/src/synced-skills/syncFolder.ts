// The sync folder of one project, at the root of the project's folder, which holds the skills
// synced to it (see SyncedSkills): where it is, whether it can be used, and removing it once
// it's empty.
import fs from 'node:fs/promises';
import path from 'node:path';
import { Refusal } from '../refusal.ts';

export class SyncFolder {
  static readonly NAME = 'floqix_skill_sync';

  // The sync folder, and where claude looks for skills in it.
  readonly root: string;
  readonly skills: string;
  private readonly project: string;

  // The sync folder of the project in the folder project.
  constructor(project: string) {
    this.project = project;
    this.root = path.join(project, SyncFolder.NAME);
    this.skills = path.join(this.root, '.claude', 'skills');
  }

  // Refuses a project whose folder isn't there, rather than make it one.
  async checkProject() {
    const found = await fs.stat(this.project).catch(() => undefined);
    if (!found?.isDirectory()) throw new Refusal(`There's no folder at ${this.project}.`);
  }

  // Refuses a sync folder that a link leads out of the project, as a repository cloned from
  // elsewhere could have one, which would have the app write or delete files anywhere.
  async checkNoLinks() {
    for (const each of [this.root, path.dirname(this.skills), this.skills]) {
      const found = await fs.lstat(each).catch(() => undefined);
      if (found?.isSymbolicLink()) throw new Refusal(`${each} is a link, so nothing is synced there.`);
    }
  }

  // Removes it once no skill is left in it. Each folder goes only once it's empty, so nothing
  // else that's there does.
  async removeIfEmpty() {
    for (const each of [this.skills, path.dirname(this.skills), this.root]) {
      try {
        await fs.rmdir(each);
      } catch {
        return;
      }
    }
  }
}
