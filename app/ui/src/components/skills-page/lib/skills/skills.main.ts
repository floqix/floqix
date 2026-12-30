// Runs in the main process (see the top of main.ts): the skills that the Skills page lists
// (see SkillsPage.main.ts), and the + menu under a chat's text box, each read from its folder
// as it is now: those in your list, which the app keeps; its own, its system skills; and
// those in your projects. It also searches a folder for skills to add to your list.
import path from 'node:path';
import { app } from 'electron';
import { AppPlugin } from '../../../../lib/appPlugin.main.ts';
import type { Project, SessionSkill, Skill, SkillSearch } from '../../../../lib/bridge.ts';
import { Desktop } from '../../../../lib/desktop.main.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { SkillFolders } from '../../../../lib/skill-folders/skillFolders.main.ts';
import { ProjectSkillsReader } from './projectSkillsReader.main.ts';
import { SavedSkills } from './savedSkills.main.ts';
import { SkillFinder } from './skill-finder/skillFinder.main.ts';

export class Skills {
  // What the Skills page calls where a system skill is, under its name in its details.
  private static readonly SYSTEM_PLACE = 'Comes with Floqix';

  // The skills in your list, in the order they were added.
  static inList(): Promise<Skill[]> {
    return Promise.all(SavedSkills.folders().map((folder) => SkillFolders.readSkill(folder)));
  }

  // Keeps the skills in folders, as the page sent them, as your list, and gives the folders of
  // those you've just added to it.
  static saveList(folders: unknown[]) {
    return SavedSkills.save(folders);
  }

  // The skills in your list whose folders are still there, for a chat whose session works in
  // sessionFolder. Each says why Claude loads it there anyway, if it does, which it never
  // does on a host (onHost), as the skills are on the local machine.
  static async forSession(sessionFolder: string, onHost: boolean): Promise<SessionSkill[]> {
    const skills = await Skills.inList();
    return skills
      .filter((skill) => !skill.missing)
      .map(({ path: folder, name, description }): SessionSkill => {
        const always = onHost ? undefined : SkillFolders.alwaysOnIn(folder, sessionFolder);
        return always ? { path: folder, name, description, always } : { path: folder, name, description };
      });
  }

  // The skills that come with the app, in its own plugin (see AppPlugin), which Claude has
  // in every session: its system skills, A to Z. They're never in your list, so they can't be
  // removed from it.
  static async system(): Promise<Skill[]> {
    const folders = AppPlugin.skillFolders(AppPlugin.folder(app.getAppPath()));
    const skills = await Promise.all(folders.map((folder) => SkillFolders.readSkill(folder)));
    return skills.map((skill): Skill => ({ ...skill, scope: 'system', place: Skills.SYSTEM_PLACE }));
  }

  // The skills in the .claude/skills of each of projects, read on the host it's on, or here.
  static inProjects(projects: Project[]): Promise<Skill[]> {
    return ProjectSkillsReader.read(projects, (hostId) => HostClients.of(hostId) ?? {});
  }

  // The skills in folder, and in the folders in it, to add to your list.
  static search(folder: string): Promise<SkillSearch> {
    return SkillFinder.search(path.resolve(folder));
  }

  // Shows the SKILL.md of the skill in folder picked out there, in the system's file manager.
  static showInFolder(folder: string) {
    Desktop.showInFolder(path.join(folder, SkillFolders.SKILL_FILE));
  }
}
