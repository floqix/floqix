import { CopyStates } from '../../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../../../lib/ProjectCopy.ts';

// What the Projects tab of a page says of the copies of what's called name, beside how each of them
// is (see CopyState): on the button that resyncs several, for screen readers on the one that resyncs
// one, and once a resync is done, and where there's no copy to list.
export class SyncWords {
  // How many projects a resync says the names of, rather than how many there are.
  private static readonly NAMED = 3;
  private static readonly LIST = new Intl.ListFormat('en', { type: 'conjunction' });

  // The button that resyncs all that need it (due), or tries again those that have all failed.
  static resyncAll(due: ProjectCopy[]) {
    if (due.every(({ state }) => state === CopyStates.FAILED)) return CopyStates.FAILED.action;
    return `Resync ${SyncWords.projects(due.length)}`;
  }

  // What screen readers call the button that resyncs copy alone, which only says what it does.
  static resyncOne(copy: ProjectCopy) {
    return `${copy.state.action}: ${SyncWords.nameOf(copy)}`;
  }

  // What came of a resync, by how the copies it was for then are: where it was synced to, and where
  // it couldn't be, with why when that's the same for all of those.
  static result(name: string, copies: ProjectCopy[]) {
    const synced = copies.filter(({ state }) => state === CopyStates.SYNCED);
    const unsynced = copies.filter(({ state }) => state !== CopyStates.SYNCED);
    const [problem = '', ...others] = new Set(unsynced.map((copy) => copy.problem));
    const said = [];
    if (synced.length > 0) said.push(`Synced ${name} to ${SyncWords.names(synced)}.`);
    if (unsynced.length > 0) said.push(`Couldn't sync ${synced.length > 0 ? 'it' : name} to ${SyncWords.names(unsynced)}${problem && others.length === 0 ? `: ${problem}` : '.'}`);
    return said.join(' ');
  }

  // What stands in place of the projects while there are none, under a line that says so.
  static noProjects(name: string) {
    return `Floqix copies ${name} to each project you add, into its .floqix folder.`;
  }

  // What stands in their place where it can't be copied to any (problem says why, in a sentence).
  static uncopiable(name: string, problem = '') {
    return `Floqix can't copy ${name} to your projects. ${problem}`.trimEnd();
  }

  private static projects(count: number) {
    return count === 1 ? '1 project' : `${count} projects`;
  }

  // The names of the projects that copies are in, or how many they are, once there are too many to
  // listen to.
  private static names(copies: ProjectCopy[]) {
    return copies.length > SyncWords.NAMED ? SyncWords.projects(copies.length) : SyncWords.LIST.format(copies.map(SyncWords.nameOf));
  }

  // The name of the project that a copy is in, with the host it's on, as two projects on two
  // machines often have one name.
  private static nameOf({ project, host }: ProjectCopy) {
    return host ? `${project.name} on ${host.name}` : project.name;
  }
}
