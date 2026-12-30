// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how the claude a chat works with gets the skills installed in the chat's
// session from the + menu (see AddMenu), for ClaudeInput.main.ts and TabClaude
// (tabClaude.main.ts).
//
// claude loads skills from .claude/skills in each folder it's started with as an extra
// directory (--add-dir), but not from a skill's own folder given that way. So the app
// keeps a folder for each chat, its chat folder, and links each skill installed in the
// chat's session into the chat folder's .claude/skills, named for the skill's folder,
// which stays where it is. claude loads skills from a folder only if it started with it,
// so each claude starts with its chat folder, even with no links in it yet. When the links
// change while claude runs, it's asked to load its skills again at once (see reload):
// it watches the links too, but one the app ran took more than 15 seconds to notice a new
// one, so /name didn't work for a skill just installed.
//
// Before Claude reads a file through a link, claude checks where the link leads, and asks
// you first unless that's in a folder Claude may read. So claude is also given each
// skill's own folder to read, as the user asked: as it starts, in the settings it's
// started with, and while it runs, as the links change (see SessionSettings).
import fs from 'node:fs';
import path from 'node:path';
import type { SkillReloadingClaude } from './SkillReloadingClaude.main.ts';
import { NameCandidates } from '../../../../../lib/nameCandidates.main.ts';
import { SkillFolders } from '../../../../../lib/skill-folders/skillFolders.main.ts';

export class SessionSkills {
  // What each chat folder's links were last made to match (see sync), by the chat folder:
  // the skills' folders, as JSON.
  private static readonly synced = new Map<string, string>();

  // Makes chatFolder and its .claude/skills, if they aren't there yet, and gives chatFolder
  // back, for claude to start with (see the top of this file).
  static prepare(chatFolder: string) {
    try {
      fs.mkdirSync(SessionSkills.linksFolder(chatFolder), { recursive: true });
    } catch {
      // Not there, claude loads no skills from it, and says so if it can't start.
    }
    return chatFolder;
  }

  // Makes the links in chatFolder lead to the skills installed in its chat's session
  // (folders, the chat's skills as the page saved them): it links each whose folder is
  // still a skill, and unlinks the rest. Says whether that changed which skills are linked.
  // A chat saved with the same skills as last time changes nothing.
  static sync(chatFolder: string, folders: unknown) {
    const installed = SessionSkills.installedFolders(folders);
    const key = JSON.stringify(installed);
    if (SessionSkills.synced.get(chatFolder) === key) return false;
    SessionSkills.synced.set(chatFolder, key);
    const links = SessionSkills.linksFolder(SessionSkills.prepare(chatFolder));
    const skills = installed.filter((folder) => fs.existsSync(path.join(folder, SkillFolders.SKILL_FILE)));
    const linked = SessionSkills.linksIn(links);
    let changed = false;
    for (const [name, folder] of linked) {
      if (skills.includes(folder)) continue;
      try {
        fs.unlinkSync(path.join(links, name));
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
        SessionSkills.link(folder, path.join(links, SessionSkills.freeName(links, path.basename(folder) || 'skill')));
        changed = true;
      } catch {
        // Left out, as when the app can't write its data folder, or a junction can't lead
        // to the skill's folder (see link).
      }
    }
    return changed;
  }

  // The skills' folders that the links in chatFolder lead to, A to Z, leaving out any that
  // are gone.
  static linked(chatFolder: string) {
    return [...SessionSkills.linksIn(SessionSkills.linksFolder(chatFolder)).values()]
      .filter(SessionSkills.isFolder)
      .sort((a, b) => a.localeCompare(b));
  }

  // The same folders, those that are gone too, each by what claude lists its skill as beside
  // another that it has by the name of the link, such as one in the project: the chat folder's
  // name, then the link's, such as 7:pdf.
  static installed(chatFolder: string) {
    const links = [...SessionSkills.linksIn(SessionSkills.linksFolder(chatFolder))];
    return new Map(links.map(([name, folder]) => [`${path.basename(chatFolder)}:${name}`, folder]));
  }

  // The settings that give claude the skills' folders (folders; see linked) to read.
  static settings(folders: string[]) {
    return { permissions: { additionalDirectories: folders } };
  }

  // Has a claude that runs (claude) take the links as they are now, and resolves with the
  // skills it then has loaded, or with undefined when it couldn't: it's given the settings
  // that go with the links (settings; see SessionSettings.whileRunning), and then loads its
  // skills again.
  static async reload(claude: SkillReloadingClaude, settings: object) {
    const [, skills] = await Promise.all([claude.applyFlagSettings(settings), claude.reloadSkills()]);
    return skills;
  }

  // Deletes chatFolder, as its chat has been deleted, with its links, but not the skills
  // they lead to: deleting a link leaves the folder it leads to as it was. What can't be
  // deleted is left, as while a claude still watches the links.
  static remove(chatFolder: string) {
    SessionSkills.synced.delete(chatFolder);
    const links = SessionSkills.linksFolder(chatFolder);
    for (const name of SessionSkills.linksIn(links).keys()) {
      try {
        fs.unlinkSync(path.join(links, name));
      } catch {
        // Left, and so is the folder it's in.
      }
    }
    try {
      fs.rmSync(chatFolder, { recursive: true, force: true });
    } catch {
      // Left.
    }
  }

  // Links the skill's folder (target) in as link. As the user agreed, on Windows that's a
  // junction, which any user may make, where a symbolic link needs Developer Mode or an
  // administrator, though a junction can't lead to a folder on a network share. macOS
  // and Linux have no junctions, so Node makes a symbolic link there, as it ignores the
  // type. claude loads a skill through either, and Node reads either as a link (see
  // linksIn), and deletes either without what it leads to (see remove).
  private static link(target: string, link: string) {
    fs.symlinkSync(target, link, 'junction');
  }

  // Where claude looks for skills in chatFolder.
  private static linksFolder(chatFolder: string) {
    return path.join(chatFolder, '.claude', 'skills');
  }

  // The skills' folders the chat was saved with (folders, from the page, so each is
  // checked): each an absolute path, once.
  private static installedFolders(folders: unknown) {
    if (!Array.isArray(folders)) return [];
    const full = folders.filter((folder): folder is string => typeof folder === 'string' && path.isAbsolute(folder));
    return [...new Set(full.map((folder) => path.resolve(folder)))];
  }

  // The links in links, a chat folder's .claude/skills, by name, each with the folder it
  // leads to; none when it can't be read. Anything else in it is left alone.
  private static linksIn(links: string) {
    const found = new Map<string, string>();
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(links, { withFileTypes: true });
    } catch {
      return found;
    }
    for (const entry of entries) {
      if (!entry.isSymbolicLink()) continue;
      try {
        found.set(entry.name, path.resolve(links, fs.readlinkSync(path.join(links, entry.name))));
      } catch {
        // One that can't be read is left alone.
      }
    }
    return found;
  }

  // name, or else name with the first number from 2 after it that nothing in links has,
  // as pdf-2 is when two skills' folders are both called pdf.
  private static freeName(links: string, name: string) {
    const candidates = new NameCandidates((n) => `${name}-${n}`, name);
    let free = candidates.next();
    while (fs.lstatSync(path.join(links, free), { throwIfNoEntry: false })) free = candidates.next();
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
