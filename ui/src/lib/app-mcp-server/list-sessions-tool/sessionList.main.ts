// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the list of your sessions as Claude reads it (see ListSessionsTool), a line to
// each under its project and the machine it runs on, with how many are left out, so that
// Claude never takes what it isn't shown for what isn't there.
import type { AllSessions } from '../../allSessions.main.ts';
import { AgeWords } from '../../ageWords.ts';
import type { Tab } from '../../bridge.ts';
import { SessionStates } from '../../sessionStates.ts';
import { TaskFields } from '../../taskFields.ts';
import { MachineWords } from '../machineWords.main.ts';
import type { ProjectSessions } from '../projectSessions.main.ts';
import { SessionFields } from '../sessionFields.main.ts';

export class SessionList {
  // What each session's line holds. The task is left out for a session that works on none.
  private static readonly HEADING = 'ID: title | state | last message or answer | task';

  private readonly all: AllSessions;
  // The sessions listed, by their IDs.
  private readonly listed: Set<number>;

  // The list of the sessions listed, out of all there are.
  constructor(all: AllSessions, listed: Tab[]) {
    this.all = all;
    this.listed = new Set(listed.map((session) => session.id));
  }

  // How many sessions there are, how many of them Claude asked for (matching), when it
  // narrowed the list, and that the list has only the most recently active of those, when
  // it leaves any out.
  count(matching: number, narrowed: boolean) {
    const total = this.all.all().length;
    const sessions = `${total} ${total === 1 ? 'session' : 'sessions'}`;
    if (narrowed && matching === 0) return `None of the user's ${sessions} match.`;
    const count = narrowed ? `${matching} of the user's ${sessions} ${matching === 1 ? 'matches' : 'match'}` : `The user has ${sessions}`;
    return this.listed.size < matching ? `${count}, and these are the ${this.listed.size} most recently active.` : `${count}.`;
  }

  // The sessions of each of projects, those listed the most recently active first, and how
  // many others it has, or undefined for no projects.
  of(projects: ProjectSessions[]) {
    if (projects.length === 0) return undefined;
    return [SessionList.HEADING, ...projects.map((project) => this.ofProject(project))].join('\n\n');
  }

  // The containers and SSH hosts that no project of projects is on, on a line, or undefined
  // when there's none.
  hostsWithout(projects: ProjectSessions[]) {
    const without = this.all.hosts().filter((host) => !projects.some((project) => project.host?.id === host.id));
    if (without.length === 0) return undefined;
    const names = without.map((host) => {
      const offline = MachineWords.offline(host, this.all.connectionTo(host.id));
      return offline ? `${MachineWords.of(host)} (${offline})` : MachineWords.of(host);
    });
    return `Without a project: ${names.join(', ')}`;
  }

  // A project's part of the list, under its name, its machine, and that the app can't reach
  // it, when it can't.
  private ofProject(project: ProjectSessions) {
    const offline = project.host && MachineWords.offline(project.host, this.all.connectionTo(project.host.id));
    const listed = SessionFields.byActivity(project.sessions.filter((session) => this.listed.has(session.id)));
    const leftOut = project.sessions.length - listed.length;
    return [
      offline ? `${project.heading()} | ${offline}` : project.heading(),
      ...listed.map((session) => this.line(session, offline !== undefined)),
      ...(leftOut > 0 ? [`${leftOut} more left out`] : []),
      ...(project.sessions.length === 0 ? ['No sessions'] : []),
    ].join('\n');
  }

  // A session's line (see HEADING). What the app last knew of Claude's work on a host that's
  // offline may have changed since.
  private line(session: Tab, offline: boolean) {
    const state = SessionFields.state(session);
    const lastMessageAt = SessionFields.lastMessageAt(session);
    const task = this.all.tasks().find((each) => each.id === session.taskId);
    return [
      SessionFields.idAndTitle(session),
      offline && SessionStates.of(session) === 'working' ? `${state} when last connected` : state,
      lastMessageAt === undefined ? 'never' : AgeWords.inWords(Date.now() - lastMessageAt),
      ...(task ? [TaskFields.displayId(task)] : []),
    ].join(' | ');
  }
}
