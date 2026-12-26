// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: finds the project that Claude names when it calls one of the app's own MCP
// server's tools (see ListSessionsTool), by its name, or by its name and machine when others
// have the name too.
import type { ProjectSessions } from './projectSessions.main.ts';

export class ProjectFinder {
  private readonly projects: ProjectSessions[];

  // Finds any of projects.
  constructor(projects: ProjectSessions[]) {
    this.projects = projects;
  }

  // The project that name names, in capitals or not. When none has it, or more than one does,
  // it's undefined, and notFound says which.
  find(name: string) {
    const found = this.matching(name);
    return found.length === 1 ? found[0] : undefined;
  }

  // What Claude is told when find finds no one project by name.
  notFound(name: string) {
    const headings = (projects: ProjectSessions[]) => projects.map((project) => project.heading()).join('\n');
    const found = this.matching(name);
    if (found.length === 0) return `No project is called ${name}. These are the projects, each with its machine:\n${headings(this.projects)}`;
    if (new Set(found.map((project) => project.heading())).size < found.length) {
      return `${found.length} projects are called ${name} on the same machine, so no name tells them apart. The user can rename one in Floqix.`;
    }
    return `${found.length} projects are called ${name}. Give the one you mean with its machine, as here:\n${headings(found)}`;
  }

  // The projects that name names, by their names alone, or with their machines.
  private matching(name: string) {
    const wanted = name.trim().toLowerCase();
    return this.projects.filter((project) => [project.name, project.heading()].some((each) => each.toLowerCase() === wanted));
  }
}
