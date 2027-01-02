// The links that have the claudes of one project load copies of skills from its .floqix folder (see
// SkillLinks). claude looks for skills in the .claude/skills of a folder it's given with --add-dir, so
// there's such a folder for each project, with a link in it to each copy that claude is to load. The
// copies aren't there themselves, as not all of them are to be loaded, such as one of a skill that
// Claude has in every session on the local machine.
//
// The links are in the project rather than with the files of each claude, as Claude goes on using
// the path a skill was at when a conversation is taken up by another claude. A claude that runs
// watches them, so it has what they lead to from then on.
//
// As the user agreed for a session's own skills (see SessionSkillsFolder in the app), a link is a
// junction on Windows, which any user may make, where a symbolic link needs Developer Mode or an
// administrator, and a symbolic link elsewhere. Where a disk takes neither, such as one on the
// network, there's a copy in its place.
import fs from 'node:fs';
import path from 'node:path';
import { Folder } from '../../folder/folder.ts';
import { CopyIds } from '../copyIds.ts';

export class ProjectSkillLinks {
  // The name of the folder that claude is given, which claude puts before a skill's when another has
  // that name, as in .floqix:deploy, so it's one that says where the skill is from.
  private static readonly NAME = '.floqix';

  // The folder that claude is given, for it to load the skills that the links lead to.
  readonly folder: string;

  // Each folder that's only for these links, one in another, down to the one that the links are in.
  readonly folders: string[];

  // Where the links are.
  private readonly skills: string;

  // The links in the folder at root, which is only for them.
  constructor(root: string) {
    this.folder = path.join(root, ProjectSkillLinks.NAME);
    const parent = path.join(this.folder, '.claude');
    this.skills = path.join(parent, 'skills');
    this.folders = [root, this.folder, parent, this.skills];
  }

  // Has there be a link to each of copies, the folders of skills, by its name, and no other.
  set(copies: string[]) {
    for (const name of this.names()) if (!copies.some((copy) => this.leadsTo(name, copy))) this.delete(name);
    if (copies.length > 0) fs.mkdirSync(this.skills, { recursive: true });
    const linked = this.names();
    for (const copy of copies) if (!linked.includes(path.basename(copy))) this.link(copy);
  }

  // Removes the link to the copy with the ID id, if there is one. It touches nothing when one of the
  // folders is itself a link, as a project from elsewhere can have one: that may lead to your own skills.
  remove(id: string) {
    if (!this.hasOwnFolders()) return;
    for (const name of this.names()) if (CopyIds.ofSkill(name) === id) this.delete(name);
  }

  // Whether each of the folders is there, and is no link.
  private hasOwnFolders() {
    return this.folders.every((folder) => fs.lstatSync(folder, { throwIfNoEntry: false })?.isDirectory());
  }

  private names() {
    try {
      return fs.readdirSync(this.skills);
    } catch {
      return [];
    }
  }

  // Whether what's called name is a link to copy, and copy is still there.
  private leadsTo(name: string, copy: string) {
    if (name !== path.basename(copy)) return false;
    const link = path.join(this.skills, name);
    try {
      return fs.lstatSync(link).isSymbolicLink() && fs.realpathSync(link) === fs.realpathSync(copy);
    } catch {
      return false;
    }
  }

  // macOS and Linux have no junctions, so Node makes a symbolic link there.
  private link(copy: string) {
    const link = path.join(this.skills, path.basename(copy));
    try {
      fs.symlinkSync(copy, link, 'junction');
    } catch {
      fs.cpSync(copy, link, { recursive: true });
    }
  }

  // Deletes the link called name, or the copy in its place, and not what a link leads to.
  private delete(name: string) {
    Folder.delete(path.join(this.skills, name));
  }
}
