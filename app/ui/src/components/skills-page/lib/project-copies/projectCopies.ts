// Its imports come by their path rather than through @/, and with their extension, so the test
// beside this file, which Node runs, can load it.
import { useEffect, useRef } from 'react';
import type { Host, Project } from '../../../../lib/bridge.ts';
import { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import type { CopyState } from '../../../../lib/copy-state/copyState.ts';
import { CopyStates } from '../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from './interfaces/ProjectCopy.ts';
import { CheckedCopies } from './checkedCopies.ts';
import type { CopyBridge } from './interfaces/CopyBridge.ts';
import type { CopyPlaces } from './interfaces/CopyPlaces.ts';

// How the copy of each thing you've added is in each of your projects, for the Skills page, or in one
// of them, for that project's own page, and resyncing one: what the main process says of the copies
// (see CheckedCopies), put together with the projects and the hosts that the page has now. So a
// project's copy is there from the moment the project is, Checking… until something is known of it,
// and one on a host is Offline as soon as the app can't reach the host, and checked again once it
// can. What you've turned off in a project is Off there as soon as you have (see ProjectSwitches).
export class ProjectCopies {
  // Asks again how every copy is, as you may have changed one, or what it's a copy of, outside
  // the app. It's the same function each time the page is drawn, so an effect can depend on it.
  readonly checkAgain: () => void;

  private readonly checked: CheckedCopies;
  private readonly places: CopyPlaces;

  constructor(checked: CheckedCopies, places: CopyPlaces) {
    this.checked = checked;
    this.places = places;
    this.checkAgain = checked.checkAgain;
  }

  // The copies of what has its ID in ids (see CustomizationIds), as the main process says them
  // (bridge), for the page that calls it, which is drawn again as one changes. They're checked as
  // the page opens, and as another project or another of ids comes.
  static useProjectCopies(bridge: CopyBridge, ids: string[], places: CopyPlaces) {
    const made = useRef<CheckedCopies>(null);
    made.current ??= new CheckedCopies(bridge);
    const checked = made.current;
    const projectIds = places.projects.map(({ id }) => id);
    CheckedCopies.useChanges(checked);
    useEffect(() => checked.follow(ids, projectIds), [checked, ids.join('\n'), projectIds.join()]);
    return new ProjectCopies(checked, places);
  }

  // Each project's copy of what has the ID id, in the projects' order.
  of(id: string): ProjectCopy[] {
    return this.places.projects.map((project) => this.copyIn(project, id));
  }

  // The same for what can't be copied to any project (problem says why, in a sentence), such as
  // one of two skills whose folders have the same name.
  uncopiable(problem: string): ProjectCopy[] {
    return this.places.projects.map((project) => ({ project, host: this.hostOf(project), state: CopyStates.UNCOPIABLE, problem }));
  }

  // Copies what has the ID id again to the projects with projectIds, in place of the copies there,
  // and resolves with how those copies then are.
  async resync(id: string, projectIds: number[]) {
    await this.checked.resync(id, projectIds);
    return this.of(id).filter(({ project }) => projectIds.includes(project.id));
  }

  private copyIn(project: Project, id: string): ProjectCopy {
    const host = this.hostOf(project);
    if (!new ProjectSwitches(project.customizationsOff).isOn(id)) return { project, host, state: CopyStates.OFF };
    const said = this.checked.lastSaid(id, project.id);
    return { project, host, state: this.stateOf(project, id, host), syncedAt: said?.syncedAt, problem: said?.problem };
  }

  // How the copy of what has the ID id, which is on in project, is there, on host. The app can't tell
  // once it can't reach the host, whatever was last said of the copy. What it said while it couldn't
  // is no longer so once it can, nor is what it said while this was off.
  private stateOf(project: Project, id: string, host?: Host): CopyState {
    const said = CopyStates.of(this.checked.lastSaid(id, project.id)?.state ?? CopyStates.CHECKING.text);
    if (host && this.places.statusOf(host.id) !== 'connected') return CopyStates.OFFLINE;
    if (this.checked.isSyncing(id, project.id)) return CopyStates.SYNCING;
    return said === CopyStates.OFFLINE || said === CopyStates.OFF ? CopyStates.CHECKING : said;
  }

  private hostOf(project: Project) {
    return this.places.hosts.find((host) => host.id === project.hostId);
  }
}
