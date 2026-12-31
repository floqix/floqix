import { ChatPanelPage } from './chatPanelPage.ts';
import { HostsPanelPage } from './hostsPanelPage.ts';
import { NewTaskPanelPage } from './newTaskPanelPage.ts';
import type { PanelPage } from './panelPage.ts';
import { PerformancePanelPage } from './performancePanelPage.ts';
import { ProjectPanelPage } from './projectPanelPage.ts';
import { ProjectsPanelPage } from './projectsPanelPage.ts';
import { SettingsPanelPage } from './settingsPanelPage.ts';
import { SkillsPanelPage } from './skillsPanelPage.ts';
import { TaskPanelPage } from './taskPanelPage.ts';
import { TasksPanelPage } from './tasksPanelPage.ts';

// What the panel beside the sidebar can show (see PanelPage), each made once, so that the
// app tells which it shows by which it is.
export class PanelPages {
  static readonly CHAT: PanelPage = new ChatPanelPage();
  static readonly SKILLS: PanelPage = new SkillsPanelPage();
  static readonly PERFORMANCE: PanelPage = new PerformancePanelPage();
  static readonly SETTINGS: PanelPage = new SettingsPanelPage();
  static readonly PROJECTS: PanelPage = new ProjectsPanelPage();
  static readonly TASKS: PanelPage = new TasksPanelPage();
  static readonly TASK: PanelPage = new TaskPanelPage();
  static readonly NEW_TASK: PanelPage = new NewTaskPanelPage();
  static readonly HOSTS: PanelPage = new HostsPanelPage();
  static readonly PROJECT: PanelPage = new ProjectPanelPage();

  // Those that sessionStorage keeps by their name. The projects' pages open are kept apart (see
  // KeptPage), as each is over one of these.
  private static readonly ALL = [
    PanelPages.CHAT,
    PanelPages.SKILLS,
    PanelPages.PERFORMANCE,
    PanelPages.SETTINGS,
    PanelPages.PROJECTS,
    PanelPages.TASKS,
    PanelPages.TASK,
    PanelPages.NEW_TASK,
    PanelPages.HOSTS,
  ];

  // The page named name (see PanelPage.name), or the chat for a name that none has.
  static named(name: string) {
    return PanelPages.ALL.find((page) => page.name === name) ?? PanelPages.CHAT;
  }
}
