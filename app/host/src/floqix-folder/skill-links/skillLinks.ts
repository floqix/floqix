// The links that have claude load copies of skills from a project's .floqix folder (see
// FloqixFolder), a set of its own for each project (see ProjectSkillLinks). Two projects can be in
// one folder, as for the front end and the back end of one repository, with other skills on in each,
// and two apps can have a project there. With one set for them all, a claude that starts for one would
// take skills from those that run for the others.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ProjectSkillLinks } from './projectSkillLinks.ts';

export class SkillLinks {
  // How much of a hash names the folder of a project's links, in hexadecimal digits. The digits of all
  // of it would take a fourth of the length that Windows allows a path.
  private static readonly NAME_LENGTH = 12;

  // The folder they're in, with a folder in it for each project's.
  readonly folder: string;
  private readonly app: string;

  // The links in the .floqix folder at root, for the app whose ID is app, which one from before it gave
  // its ID never has any made for.
  constructor(root: string, app = '') {
    this.folder = path.join(root, 'links');
    this.app = app;
  }

  // Those of the project that the app knows by the ID projectId, always at the same path. A hash of the
  // two IDs names it, so that whatever the app gives as its ID, it names a folder in this one.
  of(projectId: number) {
    const hash = createHash('sha256').update(`${this.app} ${projectId}`).digest('hex');
    return new ProjectSkillLinks(path.join(this.folder, hash.slice(0, SkillLinks.NAME_LENGTH)));
  }

  // Removes the links to the copy with the ID id, whichever projects they're for.
  remove(id: string) {
    for (const links of this.all()) links.remove(id);
  }

  private all() {
    try {
      return fs.readdirSync(this.folder).map((name) => new ProjectSkillLinks(path.join(this.folder, name)));
    } catch {
      return [];
    }
  }
}
