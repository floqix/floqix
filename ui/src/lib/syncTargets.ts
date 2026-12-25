// Where skills can be synced to, for the page, which lists them, and for the main process,
// which forgets the syncs to those that have gone. Skills are synced into a project's
// folder (see SyncedSkills in host/src/synced-skills/), so an SSH host has one target for
// each of its projects. A container has the folder that all its projects work in, and one for
// each project in another folder, as an older version of the app could make.
import type { Host } from './interfaces/Host.ts';
import type { Project } from './interfaces/Project.ts';
import type { SyncTarget } from './interfaces/SyncTarget.ts';

export class SyncTargets {
  // The sync folder's name, in a project's folder, as SyncedSkills.FOLDER has it, which the
  // page can't import, as it's Node's.
  static readonly SYNC_FOLDER = 'floqix_skill_sync';

  // The folder that the projects in a container work in.
  private static readonly CONTAINER_FOLDER = '/workspace';

  // The worktree of a fork (see Worktrees in host/src/worktrees/), from the folder its
  // session works in: the repository's folder, then the project's in it.
  private static readonly FORK_WORKTREE = /^(.*)\/\.claude\/worktrees\/fork-\d+(\/.*)?$/;

  // The targets on hosts, in their order, given the app's projects. A host that was never
  // set up has none, as the app can't reach it.
  static of(hosts: Host[], projects: Project[]): SyncTarget[] {
    return hosts.filter((host) => host.reach !== undefined).flatMap((host) => {
      const inProjects = SyncTargets.inProjects(host, projects);
      if (host.linux) return inProjects;
      return [{ host, folder: SyncTargets.CONTAINER_FOLDER }, ...inProjects.filter(({ folder }) => folder !== SyncTargets.CONTAINER_FOLDER)];
    });
  }

  // The project's folder that a session in folder on a host has its skills from: folder
  // itself, or for a fork in a worktree of its own, the project's that it was forked in.
  static projectFolder(folder: string) {
    const fork = SyncTargets.FORK_WORKTREE.exec(folder);
    return fork ? `${fork[1]}${fork[2] ?? ''}` : folder;
  }

  // What the app calls target: its host's name, with the project's where the target is one
  // project's.
  static nameOf({ host, project }: SyncTarget) {
    return project === undefined ? host.name : `${host.name}, ${project}`;
  }

  // The folder that skills synced to target go in, as the page shows it.
  static syncFolder({ folder }: SyncTarget) {
    return `${folder}/${SyncTargets.SYNC_FOLDER}`;
  }

  // The projects on host, each folder once.
  private static inProjects(host: Host, projects: Project[]) {
    const own = projects.filter((project) => project.hostId === host.id);
    return own
      .filter((project, index) => own.findIndex((each) => each.path === project.path) === index)
      .map((project): SyncTarget => ({ host, project: project.name, folder: project.path }));
  }
}
