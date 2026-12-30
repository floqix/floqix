import type { DemoHost } from './DemoHost';

// A project in the demos: its name, its folder, where it is, its limit on concurrent sessions, if
// it has one, what it has of the Skills page, by ID (picks), and the names of the skills in its own
// .claude/skills (ownSkills), which Claude has there whatever you pick.
export interface DemoProject {
  name: string;
  folder: string;
  host: DemoHost;
  limit?: number;
  picks: string[];
  ownSkills?: string[];
}
