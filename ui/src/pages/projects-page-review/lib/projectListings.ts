import type { Tab } from '@/lib/bridge';
import { SessionStates, type SessionState } from '@/lib/sessionStates';
import type { DemoSessions } from './demoSessions';
import type { ProjectListing } from './interfaces/ProjectListing';

// What the table can be sorted by, and which way.
export type ProjectColumn = 'name' | 'sessions' | 'tasks' | 'active';
export type ProjectSort = { column: ProjectColumn; ascending: boolean };

// Whose turn it is in a project: yours, Claude's, or nobody's.
export type ProjectNeed = 'you' | 'working' | 'nothing';

// The projects as a demo's page lists them (see ProjectListing): found, sorted and grouped,
// and what the page says of them all.
export class ProjectListings {
  // The order the page opens in: those you were last in at the top.
  static readonly LATEST_FIRST: ProjectSort = { column: 'active', ascending: false };

  // What a session needs, the most pressing first.
  private static readonly PRESSING: SessionState[] = ['asking', 'failed', 'unread', 'working', 'waiting', 'read'];

  static of(demo: DemoSessions): ProjectListing[] {
    return demo.projects().map((project) => {
      const sessions = demo.sessionsOf(project.id);
      const times = sessions.flatMap(({ lastMessageAt }) => (lastMessageAt === undefined ? [] : [lastMessageAt]));
      return {
        project,
        host: demo.hostOf(project),
        sessions,
        openTasks: demo.openTasksOf(project.id),
        lastActiveAt: times.length ? Math.max(...times) : undefined,
      };
    });
  }

  // Those of listings whose name, folder or host has the search's words.
  static matching(listings: ProjectListing[], query: string) {
    const words = query.trim().toLowerCase();
    return listings.filter(({ project, host }) => [project.name, project.path, host?.name ?? ''].join('\n').toLowerCase().includes(words));
  }

  // The same, sorted by a column. Sessions goes by what needs you most, then by the latest.
  static sorted(listings: ProjectListing[], { column, ascending }: ProjectSort) {
    const compare = ProjectListings.COMPARES[column];
    return listings.toSorted((a, b) => (ascending ? compare(a, b) : compare(b, a)) || (b.lastActiveAt ?? 0) - (a.lastActiveAt ?? 0));
  }

  // A project's sessions, those that need you first, then the latest.
  static byNeed(sessions: Tab[]) {
    return sessions.toSorted((a, b) => ProjectListings.rank(a) - ProjectListings.rank(b) || (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));
  }

  static needOf({ sessions }: Pick<ProjectListing, 'sessions'>): ProjectNeed {
    const rank = ProjectListings.mostPressing(sessions);
    if (rank <= ProjectListings.PRESSING.indexOf('unread')) return 'you';
    return rank <= ProjectListings.PRESSING.indexOf('waiting') ? 'working' : 'nothing';
  }

  // The line under the page's heading: how many there are, then only what needs you.
  static summary(listings: ProjectListing[]) {
    if (listings.length === 0) return 'A project is a folder Claude works in, with its own sessions.';
    const count = (state: SessionState) => listings.flatMap(({ sessions }) => sessions).filter((session) => SessionStates.of(session) === state).length;
    const [asking, failed, unread] = [count('asking'), count('failed'), count('unread')];
    return [
      `${listings.length} ${listings.length === 1 ? 'project' : 'projects'}`,
      asking ? `${asking} ${asking === 1 ? 'session needs' : 'sessions need'} your input` : '',
      failed ? `${failed} stopped on an error` : '',
      unread ? `${unread} unread` : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }

  // How each column orders two projects.
  private static readonly COMPARES: Record<ProjectColumn, (a: ProjectListing, b: ProjectListing) => number> = {
    name: (a, b) => a.project.name.localeCompare(b.project.name),
    sessions: (a, b) => ProjectListings.mostPressing(a.sessions) - ProjectListings.mostPressing(b.sessions),
    tasks: (a, b) => a.openTasks.length - b.openTasks.length,
    active: (a, b) => (a.lastActiveAt ?? 0) - (b.lastActiveAt ?? 0),
  };

  private static rank(session: Tab) {
    return ProjectListings.PRESSING.indexOf(SessionStates.of(session));
  }

  // The rank of the session that needs the most, one past the last for a project with none.
  private static mostPressing(sessions: Tab[]) {
    return Math.min(ProjectListings.PRESSING.length, ...sessions.map(ProjectListings.rank));
  }
}
