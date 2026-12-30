import type { DemoHost } from '../interfaces/DemoHost';
import type { DemoProject } from '../interfaces/DemoProject';
import type { ProjectCopy } from '../interfaces/ProjectCopy';
import type { Library } from '../library/library';
import { SampleHosts } from '../sampleHosts';

// What a demo starts from: a new project (NewProjectScenario), as every demo does until you pick
// another, the settings of one that's there (SettingsScenario), a new project with forty skills to
// pick from (ManySkillsScenario) or none yet (NoSkillsScenario), or the settings of one whose host
// is offline (OfflineHostScenario). DemoScenarios has one of each.
export abstract class DemoScenario {
  // What it's called, over the demo.
  abstract readonly label: string;

  // What's on the Skills page.
  abstract readonly library: Library;

  // The project whose settings are open, or what you've filled in of the new one (isNew).
  abstract readonly project: DemoProject;
  readonly isNew: boolean = true;

  // How each of the project's copies is, by ID.
  readonly copies: ReadonlyMap<string, ProjectCopy> = new Map();

  readonly hosts: DemoHost[] = SampleHosts.ONLINE;

  // That many days ago, in ms since 1970.
  protected static daysAgo(days: number) {
    return Date.now() - days * 24 * 60 * 60_000;
  }
}
