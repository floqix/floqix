// Which project's sessions may read those in which other (see ProjectAccess), in words, the
// same in the permission prompt that asks you to allow it (see AccessRequest in
// app-mcp-server/) and in Settings, where you revoke it (see ProjectAccessTab). Its tests run
// it in Node, which finds our files by their paths, with .ts, as does the main process.
import type { Host, Project, ProjectAccess } from './bridge.ts';

export class ProjectAccessWords {
  // The project whose sessions may read (reader), and the one they may read (project), each
  // undefined for the sessions in no project, and the host each is on, if it's on one.
  private readonly reader: Project | undefined;
  private readonly project: Project | undefined;
  private readonly readerHost: Host | undefined;
  private readonly projectHost: Host | undefined;

  // The words for access, among all your projects and hosts.
  constructor(access: ProjectAccess, projects: Project[], hosts: Host[]) {
    const hostOf = (project: Project | undefined) => hosts.find((host) => host.id === project?.hostId);
    this.reader = projects.find((project) => project.id === access.readerId);
    this.project = projects.find((project) => project.id === access.projectId);
    this.readerHost = hostOf(this.reader);
    this.projectHost = hostOf(this.project);
  }

  // The question that asks you to allow it, such as "Do you want to let the sessions in garden
  // read those in shop-api on build-box?".
  question() {
    return `Do you want to let the sessions in ${this.readerName()} read those in ${this.projectName()}?`;
  }

  // That you've allowed it, such as "Sessions in garden can read those in shop-api on
  // build-box".
  allowed() {
    return `Sessions in ${this.readerName()} can read those in ${this.projectName()}`;
  }

  // Where the sessions that may read run, as what they read goes there.
  whereItGoes() {
    if (!this.reader) return 'Sessions in no project run on your local machine.';
    if (!this.readerHost) return `${this.reader.name} is on your local machine.`;
    const { linux, name } = this.readerHost;
    return `${this.reader.name} is ${linux ? 'on the SSH host' : 'in the container'} ${name}, so what its sessions read goes there.`;
  }

  private readerName() {
    return this.reader?.name ?? 'no project';
  }

  // The name of the project they may read, with the host it's on, as two projects on two
  // machines often have one name. Where the other is, whereItGoes says.
  private projectName() {
    if (!this.project) return 'no project';
    return this.projectHost ? `${this.project.name} on ${this.projectHost.name}` : this.project.name;
  }
}
