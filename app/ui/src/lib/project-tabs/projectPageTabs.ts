import type { ProjectTab } from './projectTab.ts';
import { SettingsProjectTab } from './settingsProjectTab.ts';
import { SkillsProjectTab } from './skillsProjectTab.ts';

// The tabs of a project's page (see ProjectTab), each made once, so that the app tells which one is
// open by which it is.
export class ProjectPageTabs {
  static readonly SKILLS: ProjectTab = new SkillsProjectTab();
  static readonly SETTINGS: ProjectTab = new SettingsProjectTab();

  private static readonly ALL = [ProjectPageTabs.SKILLS, ProjectPageTabs.SETTINGS];

  // The tab named name (see ProjectTab.name), or Skills for a name that none has.
  static named(name: string) {
    return ProjectPageTabs.ALL.find((tab) => tab.name === name) ?? ProjectPageTabs.SKILLS;
  }
}
