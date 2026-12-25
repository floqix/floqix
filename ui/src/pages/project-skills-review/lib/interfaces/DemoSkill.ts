// A skill in a demo: its name and description, its folder, and whose it is: yours, one
// you've added; a project's, in that project's .claude/skills (projectId); or a system
// skill, which comes with Floqix. place is what its details say it is, such as Personal.
export interface DemoSkill {
  name: string;
  description: string;
  path: string;
  scope: 'yours' | 'project' | 'system';
  place: string;
  projectId?: number;
}
