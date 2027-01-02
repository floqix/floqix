// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the folder that a session's claude loads the skills installed in the session from,
// which you install from the + menu (see AddMenu). SessionSkills keeps each session's.
//
// claude loads skills from .claude/skills in each folder it's started with as an extra
// directory (--add-dir), but not from a skill's own folder given that way. So each skill
// installed in the session is linked into this folder's .claude/skills, named for the skill's
// own folder, which stays where it is. claude loads skills from a folder only if it started
// with it, so each claude starts with this one, even with no links in it yet. When the links
// change while claude runs, it's asked to load its skills again at once (see reloadIn):
// it watches the links too, but one the app ran took more than 15 seconds to notice a new
// one, so /name didn't work for a skill just installed.
//
// Before Claude reads a file through a link, claude checks where the link leads, and asks
// you first unless that's in a folder Claude may read. So claude is also given each
// skill's own folder to read, as the user asked: as it starts, in the settings it's
// started with, and while it runs, as the links change (see SessionSettings).
import fs from 'node:fs';
import path from 'node:path';
import { Folder } from '../../../../../../../../host/src/folder/folder.ts';
import type { SkillReloadingClaude } from './SkillReloadingClaude.main.ts';
import { NameCandidates } from '../../../nameCandidates.main.ts';
import { SkillFolders } from '../../../../../../lib/skill-folders/skillFolders.main.ts';

export class SessionSkillsFolder {
  // Where it is, an absolute path.
  readonly path: string;
  // Where claude looks for skills in it.
  private readonly links: string;
  // What its links were last made to match (see sync): the skills' folders, as JSON.
  private synced?: string;

  constructor(folder: string) {
    this.path = folder;
    this.links = path.join(folder, '.claude', 'skills');
  }

  // Makes the folder and its .claude/skills, if they aren't there yet, and gives its path, for
  // claude to start with (see the top of this file).
  prepare() {
    try {
      fs.mkdirSync(this.links, { recursive: true });
    } catch {
      // Not there, claude loads no skills from it, and says so if it can't start.
    }
    return this.path;
  }

  // Makes the links in the folder lead to the skills installed in its session (folders, the
  // chat's skills as the page saved them): it links each whose folder is still a skill, and
  // unlinks the rest. Says whether that changed which skills are linked. A chat saved with
  // the same skills as last time changes nothing.
  sync(folders: unknown) {
    const installed = SessionSkillsFolder.installedFolders(folders);
    const key = JSON.stringify(installed);
    if (this.synced === key) return false;
    this.synced = key;
    this.prepare();
    const skills = installed.filter((folder) => fs.existsSync(path.join(folder, SkillFolders.SKILL_FILE)));
    const linked = this.linksNow();
    let changed = false;
    for (const [name, folder] of linked) {
      if (skills.includes(folder)) continue;
      try {
        fs.unlinkSync(path.join(this.links, name));
        linked.delete(name);
        changed = true;
      } catch {
        // Kept, as when the link has gone already.
      }
    }
    const targets = new Set(linked.values());
    for (const folder of skills) {
      if (targets.has(folder)) continue;
      try {
        SessionSkillsFolder.link(folder, path.join(this.links, this.freeName(path.basename(folder) || 'skill')));
        changed = true;
      } catch {
        // Left out, as when the app can't write its data folder, or a junction can't lead
        // to the skill's folder (see link).
      }
    }
    return changed;
  }

  // The skills' folders that the links lead to, A to Z, leaving out any that are gone.
  linked() {
    return [...this.linksNow().values()].filter(SessionSkillsFolder.isFolder).sort((a, b) => a.localeCompare(b));
  }

  // The same folders, those that are gone too, each by what claude lists its skill as beside
  // another that it has by the name of the link, such as one in the project: this folder's
  // name, then the link's, such as 7:pdf.
  installed() {
    return new Map([...this.linksNow()].map(([name, folder]) => [`${path.basename(this.path)}:${name}`, folder]));
  }

  // Has claude, which runs and was started with this folder, take the links as they are now, and
  // resolves with the skills it then has loaded, or with undefined when it couldn't: it's given
  // the settings that go with the links (settings; see SessionSettings.whileRunning), and then
  // loads its skills again.
  async reloadIn(claude: SkillReloadingClaude, settings: object) {
    const [, skills] = await Promise.all([claude.applyFlagSettings(settings), claude.reloadSkills()]);
    return skills;
  }

  // Deletes the folder, as its chat has been deleted, with its links, but not the skills
  // they lead to: deleting a link leaves the folder it leads to as it was. What can't be
  // deleted is left, as while a claude still watches the links.
  delete() {
    this.synced = undefined;
    try {
      Folder.delete(this.path);
    } catch {
      // Left, with what it has left.
    }
  }

  // Links the skill's folder (target) in as link. As the user agreed, on Windows that's a
  // junction, which any user may make, where a symbolic link needs Developer Mode or an
  // administrator, though a junction can't lead to a folder on a network share. macOS
  // and Linux have no junctions, so Node makes a symbolic link there, as it ignores the
  // type. claude loads a skill through either, and Node reads either as a link (see
  // linksNow), and deletes either without what it leads to (see delete).
  private static link(target: string, link: string) {
    fs.symlinkSync(target, link, 'junction');
  }

  // The skills' folders the chat was saved with (folders, from the page, so each is
  // checked): each an absolute path, once.
  private static installedFolders(folders: unknown) {
    if (!Array.isArray(folders)) return [];
    const full = folders.filter((folder): folder is string => typeof folder === 'string' && path.isAbsolute(folder));
    return [...new Set(full.map((folder) => path.resolve(folder)))];
  }

  // The links in the folder, by name, each with the folder it leads to; none when they can't be
  // read. Anything else beside them is left alone.
  private linksNow() {
    const found = new Map<string, string>();
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(this.links, { withFileTypes: true });
    } catch {
      return found;
    }
    for (const entry of entries) {
      if (!entry.isSymbolicLink()) continue;
      try {
        found.set(entry.name, path.resolve(this.links, fs.readlinkSync(path.join(this.links, entry.name))));
      } catch {
        // One that can't be read is left alone.
      }
    }
    return found;
  }

  // name, or else name with the first number from 2 after it that nothing beside the links has,
  // as pdf-2 is when two skills' folders are both called pdf.
  private freeName(name: string) {
    const candidates = new NameCandidates((n) => `${name}-${n}`, name);
    let free = candidates.next();
    while (fs.lstatSync(path.join(this.links, free), { throwIfNoEntry: false })) free = candidates.next();
    return free;
  }

  // Whether folder is a folder that's still there.
  private static isFolder(folder: string) {
    try {
      return fs.statSync(folder).isDirectory();
    } catch {
      return false;
    }
  }
}
