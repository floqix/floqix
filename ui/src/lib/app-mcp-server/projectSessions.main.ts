// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a project with its sessions and the machine they run on, as the app's own MCP
// server's tools go by them (see ListSessionsTool). The sessions in no project go together
// as a project does, under NO_PROJECT.
import type { AllSessions } from '../allSessions.main.ts';
import type { Host, Project, Tab } from '../bridge.ts';
import { TaskFields } from '../taskFields.ts';
import { MachineWords } from './machineWords.main.ts';
import { SessionFields } from './sessionFields.main.ts';

export class ProjectSessions {
  // What the sessions in no project go under, as a task in none has it.
  static readonly NO_PROJECT = TaskFields.projectName(null, []);

  // The project's ID, or null for the sessions in none; its name; the host it's on, or
  // undefined for the local machine; and its sessions.
  readonly id: number | null;
  readonly name: string;
  readonly host: Host | undefined;
  readonly sessions: Tab[];

  private constructor(project: Pick<Project, 'id' | 'name'> | undefined, host: Host | undefined, sessions: Tab[]) {
    this.id = project?.id ?? null;
    this.name = project?.name ?? ProjectSessions.NO_PROJECT;
    this.host = host;
    this.sessions = sessions;
  }

  // The sessions in no project, and then every project with its own, one without any too, as
  // the sidebar has them: the projects on the local machine, then those on each host.
  static of(all: AllSessions): ProjectSessions[] {
    const sessions = all.all();
    const projects = all.projects();
    const inProject = (project: Project) => sessions.filter((session) => session.projectId === project.id);
    const inNone = sessions.filter((session) => !projects.some((project) => project.id === session.projectId));
    const on = (host: Host | undefined) =>
      projects.filter((project) => project.hostId === host?.id).map((project) => new ProjectSessions(project, host, inProject(project)));
    return [new ProjectSessions(undefined, undefined, inNone), ...on(undefined), ...all.hosts().flatMap(on)];
  }

  // The project among projects that the session whose ID is tabId is in, or undefined when
  // none has it.
  static withSession(projects: ProjectSessions[], tabId: number | undefined) {
    return projects.find((project) => project.sessions.some((session) => session.id === tabId));
  }

  // The project with only its sessions in state, one of SessionFields.states(), or with all
  // of them for undefined.
  inState(state: string | undefined) {
    const project = this.id === null ? undefined : { id: this.id, name: this.name };
    return new ProjectSessions(project, this.host, this.sessions.filter((session) => state === undefined || SessionFields.state(session) === state));
  }

  // What Claude names the project by when another has its name: its name and its machine,
  // such as "shop-api | container on build-box".
  heading() {
    return `${this.name} | ${MachineWords.of(this.host)}`;
  }
}
