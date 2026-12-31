// The rows of the Projects page's table (see ProjectListing), from what the app keeps of its
// projects, hosts and sessions: which of them the search finds, and the order they're in. Its
// tests run it in Node, which finds our files by their paths, with .ts.
import type { Host, Project, Tab } from '../../../lib/bridge.ts';
import { LocalMachine } from '../../../lib/localMachine.ts';
import type { ProjectListing } from './ProjectListing.ts';
import { LastActiveColumn } from './project-column/lastActiveColumn.ts';
import type { ProjectColumn } from './project-column/projectColumn.ts';
import { ProjectFolderColumn } from './project-column/projectFolderColumn.ts';
import { ProjectHostColumn } from './project-column/projectHostColumn.ts';
import { ProjectNameColumn } from './project-column/projectNameColumn.ts';

// How the table is sorted: by a column, one way or the other.
export type ProjectSort = { column: ProjectColumn; ascending: boolean };

export class ProjectListings {
  private static readonly LAST_ACTIVE = new LastActiveColumn();

  // The table's columns, in order, each made once, so that the page tells which one it's
  // sorted by by which it is.
  static readonly COLUMNS: ProjectColumn[] = [new ProjectNameColumn(), new ProjectHostColumn(), new ProjectFolderColumn(), ProjectListings.LAST_ACTIVE];

  // How the page opens: with the projects you were last in at the top.
  static readonly LATEST_FIRST: ProjectSort = { column: ProjectListings.LAST_ACTIVE, ascending: false };

  // A row to each project, in the order they were added.
  static of({ projects, hosts, tabs }: { projects: Project[]; hosts: Host[]; tabs: Tab[] }): ProjectListing[] {
    return projects.map((project) => {
      const sessions = tabs.filter((tab) => tab.projectId === project.id);
      const times = sessions.flatMap((session) => session.lastMessageAt ?? []);
      return {
        project,
        host: hosts.find((host) => host.id === project.hostId),
        hasWorktrees: sessions.some((session) => session.folder !== undefined),
        lastActiveAt: times.length > 0 ? Math.max(...times) : undefined,
      };
    });
  }

  // Whether any of listings is on a host. While none is, the table has no Host column, which
  // would say Local machine in every row.
  static onHosts(listings: ProjectListing[]) {
    return listings.some(({ host }) => host !== undefined);
  }

  // Those of listings whose name, folder or host has the search's words (query), in any case.
  // Local machine counts as a host only while the table has a Host column that says it.
  static matching(listings: ProjectListing[], query: string) {
    const words = query.trim().toLowerCase();
    const local = ProjectListings.onHosts(listings) ? LocalMachine.NAME : '';
    return listings.filter(({ project, host }) => [project.name, project.path, host?.name ?? local].join('\n').toLowerCase().includes(words));
  }

  // The same, sorted as sort says, with those you were last in first among any alike there.
  static sorted(listings: ProjectListing[], { column, ascending }: ProjectSort) {
    const sign = ascending ? 1 : -1;
    return [...listings].sort((a, b) => sign * column.compare(a, b) || ProjectListings.LAST_ACTIVE.compare(b, a));
  }

}
