// The links that have claude load copies of skills from a project's .floqix folder (see
// FloqixFolder). claude looks for skills in the .claude/skills of a folder it's given with
// --add-dir, so the .floqix folder has one, with a link in it to each copy that claude is to load.
// The copies aren't there themselves, as not all of them are to be loaded, such as one of a skill
// that Claude has in every session on the local machine.
//
// The links are in the project rather than with the files of each claude, as Claude goes on using
// the path a skill was at when a conversation is taken up by another claude. A claude that runs
// watches them, so it has what they lead to from then on.
//
// As the user agreed for a session's own skills (see SessionSkills in the app), a link is a junction
// on Windows, which any user may make, where a symbolic link needs Developer Mode or an
// administrator, and a symbolic link elsewhere. Where a disk takes neither, such as one on the
// network, there's a copy in its place.
import fs from 'node:fs';
import path from 'node:path';
import { Deletion } from '../deletion.ts';
import { CopyIds } from './copyIds.ts';

export class SkillLinks {
  // The folder the links are in, and the one that's in.
  readonly folder: string;
  readonly parent: string;

  // The links in the .floqix folder at root.
  constructor(root: string) {
    this.parent = path.join(root, '.claude');
    this.folder = path.join(this.parent, 'skills');
  }

  // Has there be a link to each of copies, the folders of skills, by its name, and no other.
  set(copies: string[]) {
    for (const name of this.names()) if (!copies.some((copy) => this.leadsTo(name, copy))) this.delete(name);
    if (copies.length > 0) fs.mkdirSync(this.folder, { recursive: true });
    const linked = this.names();
    for (const copy of copies) if (!linked.includes(path.basename(copy))) this.link(copy);
  }

  // Removes the links to the copies whose IDs are in ids.
  remove(ids: string[]) {
    for (const name of this.names()) if (ids.includes(CopyIds.ofSkill(name))) this.delete(name);
  }

  private names() {
    try {
      return fs.readdirSync(this.folder);
    } catch {
      return [];
    }
  }

  // Whether what's called name is a link to copy, and copy is still there.
  private leadsTo(name: string, copy: string) {
    if (name !== path.basename(copy)) return false;
    const link = path.join(this.folder, name);
    try {
      return fs.lstatSync(link).isSymbolicLink() && fs.realpathSync(link) === fs.realpathSync(copy);
    } catch {
      return false;
    }
  }

  // macOS and Linux have no junctions, so Node makes a symbolic link there.
  private link(copy: string) {
    const link = path.join(this.folder, path.basename(copy));
    try {
      fs.symlinkSync(copy, link, 'junction');
    } catch {
      fs.cpSync(copy, link, { recursive: true });
    }
  }

  // Deletes the link called name, or the copy in its place, and not what a link leads to.
  private delete(name: string) {
    Deletion.at(path.join(this.folder, name));
  }
}
