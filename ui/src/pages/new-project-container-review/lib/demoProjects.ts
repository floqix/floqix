import { useState, useSyncExternalStore } from 'react';
import type { Host } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import type { DemoProject } from './interfaces/DemoProject';
import type { DemoSession } from './interfaces/DemoSession';
import { SampleProjects } from './sampleProjects';

// What one demo's sidebar holds: its hosts, its projects and their sessions, and the
// session whose chat is open, starting from the samples (SampleProjects). Adding or
// removing a host, adding a project, folding one and opening a session change it.
// Nothing is saved: Start over puts it back as it began. Each change makes new lists, so
// React tells one from the next.
//
// Each demo has one, made by useDemoProjects, which draws the demo again as it changes.
export class DemoProjects {
  private hostList: Host[] = SampleProjects.HOSTS;
  private projectList: DemoProject[] = SampleProjects.PROJECTS;
  private sessionList: DemoSession[] = SampleProjects.SESSIONS;
  private openId = SampleProjects.FIRST_OPEN_SESSION;
  // Where new hosts' and projects' numbers come from, after the samples', and new
  // sessions', which name them, as the app names a new session after its number.
  private readonly ids = new IdSource(100);
  private readonly sessionIds = new IdSource(SampleProjects.SESSIONS.length + 1);
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // The sidebar of the demo that calls it, made once for it, which draws the demo again
  // each time it changes.
  static useDemoProjects() {
    const [projects] = useState(() => new DemoProjects());
    useSyncExternalStore(projects.subscribe, projects.getVersion);
    return projects;
  }

  hosts() {
    return this.hostList;
  }

  // The host numbered id, if there is one.
  host(id: number | undefined) {
    return this.hostList.find((host) => host.id === id);
  }

  projects() {
    return this.projectList;
  }

  // The sessions in the project numbered projectId.
  sessionsOf(projectId: number) {
    return this.sessionList.filter((session) => session.projectId === projectId);
  }

  // The session whose chat is open.
  openSession() {
    return this.sessionList.find((session) => session.id === this.openId);
  }

  // Adds the host of a container that a demo's Add a container has reached, named after
  // its address, as Add a container names one, and gives it back.
  addHost(address: string): Host {
    const host = { id: this.ids.newId(), name: address, address };
    this.hostList = [...this.hostList, host];
    this.changed();
    return host;
  }

  // Forgets the host numbered id, with its container's projects and their sessions, as
  // Remove container does.
  removeHost(id: number) {
    const gone = new Set(this.projectList.filter((project) => project.hostId === id).map((project) => project.id));
    this.hostList = this.hostList.filter((host) => host.id !== id);
    this.projectList = this.projectList.filter((project) => !gone.has(project.id));
    this.sessionList = this.sessionList.filter((session) => !gone.has(session.projectId));
    this.changed();
  }

  // Adds a project with one empty session in it, and opens that session, as New project's
  // Create project does.
  addProject(fields: Pick<DemoProject, 'name' | 'path' | 'hostId'>) {
    const project = { ...fields, id: this.ids.newId(), open: true };
    const sessionId = this.sessionIds.newId();
    this.projectList = [...this.projectList, project];
    this.sessionList = [...this.sessionList, { id: sessionId, title: `Tab ${sessionId}`, projectId: project.id, minutesAgo: 0 }];
    this.openId = sessionId;
    this.changed();
  }

  // Folds the sessions of the project numbered id away, or brings them back.
  toggleProject(id: number) {
    this.projectList = this.projectList.map((project) => (project.id === id ? { ...project, open: !project.open } : project));
    this.changed();
  }

  // Opens the chat of the session numbered id.
  open(sessionId: number) {
    this.openId = sessionId;
    this.changed();
  }

  // Puts the samples back as they began.
  startOver() {
    this.hostList = SampleProjects.HOSTS;
    this.projectList = SampleProjects.PROJECTS;
    this.sessionList = SampleProjects.SESSIONS;
    this.openId = SampleProjects.FIRST_OPEN_SESSION;
    this.changed();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }
}
