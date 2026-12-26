import type { Tab } from '@/lib/bridge';
import { SessionStates, type SessionState } from '@/lib/sessionStates';
import type { DemoSessions } from './demoSessions';
import type { HostGroup } from './interfaces/HostGroup';
import type { ProjectListing } from './interfaces/ProjectListing';

// What a table can be sorted by, and which way.
export type ProjectColumn = 'name' | 'host' | 'folder' | 'sessions' | 'latest' | 'tasks' | 'active';
export type ProjectSort = { column: ProjectColumn; ascending: boolean };

// The projects as a demo's page lists them (see ProjectListing), found, sorted and grouped by
// their hosts.
export class ProjectListings {
  // The order the page opens in: those you were last in at the top.
  static readonly LATEST_FIRST: ProjectSort = { column: 'active', ascending: false };

  // What a session needs, the most pressing first, as the Tasks page sorts its sessions.
  private static readonly PRESSING: SessionState[] = ['asking', 'failed', 'unread', 'working', 'waiting', 'read'];

  static of(demo: DemoSessions): ProjectListing[] {
    return demo.projects().map((project) => {
      const sessions = demo.sessionsOf(project.id);
      return {
        project,
        host: demo.hostOf(project),
        sessions,
        openTasks: demo.openTasksOf(project.id),
        lastActiveAt: ProjectListings.latest(sessions)?.lastMessageAt,
      };
    });
  }

  // The one of sessions you were last in, if you were ever in any.
  static latest(sessions: Tab[]): Tab | undefined {
    return sessions.toSorted((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0))[0];
  }

  // Whether any of listings is on a host, without which a Host column would say the same in
  // every row.
  static onHosts(listings: ProjectListing[]) {
    return listings.some(({ host }) => host !== undefined);
  }

  // Those of listings whose name, folder or host has the search's words.
  static matching(listings: ProjectListing[], query: string) {
    const words = query.trim().toLowerCase();
    return listings.filter(({ project, host }) => [project.name, project.path, host?.name ?? 'Local machine'].join('\n').toLowerCase().includes(words));
  }

  // The same, sorted by a column, with the latest first where it says the same of two.
  static sorted(listings: ProjectListing[], { column, ascending }: ProjectSort) {
    const compare = ProjectListings.COMPARES[column];
    return listings.toSorted((a, b) => (ascending ? compare(a, b) : compare(b, a)) || (b.lastActiveAt ?? 0) - (a.lastActiveAt ?? 0));
  }

  // The same by host, in the Hosts page's order: the local machine, then the hosts as they were
  // added. Each host's projects stay in the order they're in.
  static byHost(listings: ProjectListing[]): HostGroup[] {
    const groups = Map.groupBy(listings, ({ host }) => host);
    return [...groups].map(([host, its]) => ({ host, listings: its })).toSorted((a, b) => (a.host?.id ?? 0) - (b.host?.id ?? 0));
  }

  // How each column orders two projects. A host goes by its name, after the local machine, and
  // sessions by what needs you most.
  private static readonly COMPARES: Record<ProjectColumn, (a: ProjectListing, b: ProjectListing) => number> = {
    name: (a, b) => a.project.name.localeCompare(b.project.name),
    host: (a, b) => (a.host?.name ?? '').localeCompare(b.host?.name ?? ''),
    folder: (a, b) => a.project.path.localeCompare(b.project.path),
    sessions: (a, b) => ProjectListings.mostPressing(a.sessions) - ProjectListings.mostPressing(b.sessions),
    latest: (a, b) => ProjectListings.rank(ProjectListings.latest(a.sessions)) - ProjectListings.rank(ProjectListings.latest(b.sessions)),
    tasks: (a, b) => a.openTasks.length - b.openTasks.length,
    active: (a, b) => (a.lastActiveAt ?? 0) - (b.lastActiveAt ?? 0),
  };

  // Where a session's state is among those that press, one past the last for no session.
  private static rank(session: Tab | undefined) {
    return session ? ProjectListings.PRESSING.indexOf(SessionStates.of(session)) : ProjectListings.PRESSING.length;
  }

  // The rank of the session that needs the most.
  private static mostPressing(sessions: Tab[]) {
    return Math.min(ProjectListings.PRESSING.length, ...sessions.map(ProjectListings.rank));
  }
}
