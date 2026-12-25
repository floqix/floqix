import type { DemoProject } from './interfaces/DemoProject';
import type { DemoSkill } from './interfaces/DemoSkill';

// The skills and projects every demo shows: four skills of yours, three projects with
// skills in their .claude/skills, one of them in a container, and a fourth project with
// none, which no demo lists, and the system skill. api-server's write-tests has the same
// name as one of yours.
export class DemoSkills {
  static readonly PROJECTS: DemoProject[] = [
    { id: 1, name: 'floqix', path: '~/code/floqix', where: 'local' },
    { id: 2, name: 'floqix-site', path: '~/code/floqix-site', where: 'local' },
    { id: 3, name: 'api-server', path: '/workspace/api-server', where: 'container', host: 'dev-box' },
    { id: 4, name: 'notes', path: '~/notes', where: 'local' },
  ];

  static readonly SKILLS: DemoSkill[] = [
    { name: 'explain-codebase', description: 'Walks through how a codebase fits together, from its entry points down.', path: '~/Downloads/skills-main/explain-codebase', scope: 'yours', place: 'skills-main' },
    { name: 'pdf', description: 'Reads, fills and merges PDF files.', path: '~/Downloads/anthropic-skills/pdf', scope: 'yours', place: 'anthropic-skills' },
    { name: 'release-notes', description: 'Writes release notes from the commits since the last tag.', path: '~/.claude/skills/release-notes', scope: 'yours', place: 'Personal' },
    { name: 'write-tests', description: 'Writes unit tests for the code you point it at, in the style of those beside it.', path: '~/.claude/skills/write-tests', scope: 'yours', place: 'Personal' },
    { name: 'coding-style', description: 'How code in this repository is written.', path: '~/code/floqix/.claude/skills/coding-style', scope: 'project', place: 'floqix', projectId: 1 },
    { name: 'open-source-licensing', description: 'What to check before copying code from another open-source project.', path: '~/code/floqix/.claude/skills/open-source-licensing', scope: 'project', place: 'floqix', projectId: 1 },
    { name: 'run-floqix', description: 'Starts the app, hidden or in a window, to check a change.', path: '~/code/floqix/.claude/skills/run-floqix', scope: 'project', place: 'floqix', projectId: 1 },
    { name: 'terminology', description: 'The technical term for each thing in this project.', path: '~/code/floqix/.claude/skills/terminology', scope: 'project', place: 'floqix', projectId: 1 },
    { name: 'deploy-site', description: 'Publishes the site to GitHub Pages and checks it went live.', path: '~/code/floqix-site/.claude/skills/deploy-site', scope: 'project', place: 'floqix-site', projectId: 2 },
    { name: 'db-migrations', description: 'Writes and checks a database migration, with its rollback.', path: '/workspace/api-server/.claude/skills/db-migrations', scope: 'project', place: 'api-server', projectId: 3 },
    { name: 'write-tests', description: "Writes tests with this API's fixtures and its test database.", path: '/workspace/api-server/.claude/skills/write-tests', scope: 'project', place: 'api-server', projectId: 3 },
    { name: 'harness', description: 'How to work inside Floqix: reporting what you made, and its tasks.', path: 'Floqix/plugin/skills/harness', scope: 'system', place: 'Comes with Floqix' },
  ];

  // Your skills, by name.
  static yours() {
    return DemoSkills.byName(DemoSkills.SKILLS.filter((skill) => skill.scope === 'yours'));
  }

  // The system skills.
  static system() {
    return DemoSkills.SKILLS.filter((skill) => skill.scope === 'system');
  }

  // The skills in project's .claude/skills, by name.
  static ofProject(project: DemoProject) {
    return DemoSkills.byName(DemoSkills.SKILLS.filter((skill) => skill.projectId === project.id));
  }

  // The projects that have skills, in the sidebar's order.
  static projectsWithSkills() {
    return DemoSkills.PROJECTS.filter((project) => DemoSkills.ofProject(project).length > 0);
  }

  // Every project skill, by name, then by project.
  static allProjectSkills() {
    return DemoSkills.byName(DemoSkills.SKILLS.filter((skill) => skill.scope === 'project'));
  }

  // The project skill is in.
  static projectOf(skill: DemoSkill) {
    return DemoSkills.PROJECTS.find((project) => project.id === skill.projectId);
  }

  // What tells skill from the others in a list and a selection.
  static keyOf(skill: DemoSkill) {
    return skill.path;
  }

  // A personal skill of yours with the same name as the project skill skill, which Claude
  // Code loads in its place, as a personal skill comes before a project's.
  static shadowing(skill: DemoSkill) {
    if (skill.scope !== 'project') return undefined;
    return DemoSkills.SKILLS.find((each) => each.scope === 'yours' && each.place === 'Personal' && each.name === skill.name);
  }

  private static byName(list: DemoSkill[]) {
    return [...list].sort((a, b) => a.name.localeCompare(b.name) || a.place.localeCompare(b.place));
  }
}
