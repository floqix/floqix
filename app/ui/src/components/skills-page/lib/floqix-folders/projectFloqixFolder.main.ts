// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the .floqix folder of one of your projects, wherever the project is. On the local
// machine, the app runs the host server's code for it itself (see FloqixFolder in
// app/host/src/floqix-folder/), and in a container or on an SSH host, it asks the host server
// there (see HostClient). FloqixFolders keeps each project's.
//
// It has copies only of what's on in the project (see ProjectSwitches). What's been turned off is
// deleted there as the folder is next filled (fill). A claude that starts in the project loads copies
// from it (see SessionCopies).
//
// A copy stays as it is, but for one to write anew (toRenew): of a skill just added to your list, of
// what you've turned on again, and all that a folder has from before you added the project in it. One
// that can't be written then, as while the app can't reach the host, is as the folder is next filled.
//
// It does one thing at a time, in the order asked, so no two are ever writing the same copy, and
// none is read while it's written. A copy that Floqix makes there by itself and can't is logged,
// and the rest go on. One you resync says what came of it.
//
// It remembers what the app has seen of the copies since it started: when each was last synced,
// to say so while it can't reach the host, and why one couldn't be written, until it has been.
import { FloqixFolder } from '../../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { CustomizationCopies } from '../../../../../../host/src/protocol/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../host/src/protocol/interfaces/FloqixFolderContents.ts';
import type { FoundCopies } from '../../../../../../host/src/protocol/interfaces/FoundCopies.ts';
import type { FoundCopy } from '../../../../../../host/src/protocol/interfaces/FoundCopy.ts';
import type { CheckedCopy } from '../../../../lib/bridge.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import type { CopyState } from '../../../../lib/copy-state/copyState.ts';
import { CopyStates } from '../../../../lib/copy-state/copyStates.ts';
import { CustomizationIds } from '../../../../lib/customizationIds.ts';
import type { Customization } from './customization/customization.main.ts';

export class ProjectFloqixFolder {
  // The project's own folder, an absolute path on the machine it's on.
  readonly project: string;
  // This copy of the app's ID, as only the copies that it wrote count (see AppInstance.id).
  readonly app: string;
  // The app's client of the container or the SSH host it's on, or none on the local machine.
  private readonly host?: HostClient;
  // What's on in the project, or in all those that are in the same folder, taken together.
  private switches = new ProjectSwitches();
  // What was asked of it last, done or not, which the next waits for.
  private last: Promise<unknown> = Promise.resolve();
  // Whether it was found to be Floqix's own as it was last prepared, once that's known (see isOwn).
  private own?: boolean;
  // The IDs of what couldn't be copied there, and that has no copy there from before (see lacksCopy).
  private readonly uncopied = new Set<string>();
  // The IDs of the copies to write anew, whether the folder has them or not, until they have been.
  private readonly toRenew = new Set<string>();
  // Whether all the copies that the folder has are to be written anew, until the app has seen which
  // they are.
  private isFromBefore = false;
  // When each copy was last synced, as last seen, a Date.now() time, by the copy's ID.
  private readonly syncedAt = new Map<string, number>();
  // When the app last wrote each copy, a Date.now() time, by the copy's ID, as when it was last synced
  // can be by the host's clock, which may differ from this one.
  private readonly writtenAt = new Map<string, number>();
  // Why each copy that couldn't be written the last time wasn't, by the copy's ID.
  private readonly problems = new Map<string, string>();

  constructor(project: string, app: string, host?: HostClient) {
    this.project = project;
    this.app = app;
    this.host = host;
  }

  // Whether the project is on the host that client is the app's client of.
  isOn(client: HostClient) {
    return this.host === client;
  }

  // Whether the project is on the local machine.
  isLocal() {
    return this.host === undefined;
  }

  // Whether the folder is Floqix's own, and not one that came with the project's repository, say (see
  // FloqixFolder.prepare), as it was when it was last filled. undefined until the app has found out,
  // as before it has reached the host.
  isOwn() {
    return this.own;
  }

  // Whether the folder has no copy of what has the ID id because it couldn't be copied, as when a
  // skill is too large, or Floqix can't use the folder. What's still to be copied there doesn't count,
  // as its copy is about to come.
  lacksCopy(id: string) {
    return this.own === false || this.uncopied.has(id);
  }

  // Whether the app has written one of the copies whose IDs are in ids after the time since, a
  // Date.now() time.
  hasWritten(ids: string[], since: number) {
    return ids.some((id) => (this.writtenAt.get(id) ?? 0) > since);
  }

  // Goes by switches from now on, and says whether that changes what the folder should have.
  switchTo(switches: ProjectSwitches) {
    const isChanged = !switches.isSameAs(this.switches);
    for (const id of this.switches.customizationsOff()) if (switches.isOn(id)) this.toRenew.add(id);
    this.switches = switches;
    return isChanged;
  }

  // Copies those of customizations that the folder has no copy of yet, or has one to write anew of,
  // deletes the copies of what's off, and resolves once that's done. The folder is made first when it
  // isn't there.
  fill(customizations: Customization[]) {
    return this.next(() => this.fillNow(customizations));
  }

  // Fills the folder in the same way, but writes all the copies that it has already anew, as those are
  // from before.
  refill(customizations: Customization[]) {
    return this.next(() => {
      this.isFromBefore = true;
      return this.fillNow(customizations);
    });
  }

  // Copies all of customizations that are on, each in place of any copy there by its name.
  copy(customizations: Customization[]) {
    return this.next(async () => {
      for (const { id } of customizations) this.toRenew.add(id);
      const contents = await this.prepare();
      if (contents) await this.copyAll(customizations, contents);
    });
  }

  // Says how the copy of each of customizations there is now.
  check(customizations: Customization[]) {
    return this.next(() => this.checkAll(customizations));
  }

  // Copies customization, in place of any copy there by its name, and says how the copy then is:
  // synced, or why it couldn't be.
  resync(customization: Customization) {
    return this.next(() => this.put(customization));
  }

  // What run comes to, once what was asked before it is done, however that went.
  private next<T>(run: () => Promise<T>) {
    const done = this.last.then(run);
    this.last = done.catch(() => undefined);
    return done;
  }

  // What fill does.
  private async fillNow(customizations: Customization[]) {
    const contents = await this.prepare();
    if (!contents) return;
    if (this.isFromBefore) for (const id of CustomizationIds.of(contents)) this.toRenew.add(id);
    this.isFromBefore = false;
    await this.deleteOff(contents);
    const due = customizations.filter((customization) => !customization.isIn(contents) || this.toRenew.has(customization.id));
    await this.copyAll(due, contents);
  }

  // Copies those of customizations that are on to the folder, which had contents before, and logs each
  // that couldn't be, unless the app can no longer reach the host, as what's still to be copied there
  // is once it can.
  private async copyAll(customizations: Customization[], contents: FloqixFolderContents) {
    for (const customization of customizations) {
      if (!this.switches.isOn(customization.id)) continue;
      const { problem } = await this.put(customization);
      if (!this.isReachable()) return;
      if (!problem) continue;
      if (!customization.isIn(contents)) this.uncopied.add(customization.id);
      console.error(`Couldn't copy ${customization.name} to ${FloqixFolder.NAME} in ${this.project}: ${problem}`);
    }
  }

  // Deletes the copies of what's off, of all that the folder has (contents). One that stays, as when
  // a claude there still runs with it, is deleted once the folder is filled again.
  private async deleteOff(contents: FloqixFolderContents) {
    const off = CustomizationIds.of(contents).filter((id) => !this.switches.isOn(id));
    if (off.length === 0) return;
    try {
      await (this.host ? this.host.removeFromFloqixFolder(this.project, this.app, off) : this.local().remove(off));
      for (const id of off) this.syncedAt.delete(id);
    } catch (error) {
      if (this.isReachable()) console.error(`Couldn't delete the copies of what's off from ${FloqixFolder.NAME} in ${this.project}: ${ProjectFloqixFolder.wordsOf(error)}`);
    }
  }

  // Makes the folder, unless it's there, and gives what it has copies of, or undefined when it
  // couldn't be made, which is logged as with a copy, or the host's host server is from before
  // copies. While the app can't reach the host, whether the folder is Floqix's own stays as it was
  // last found.
  private async prepare() {
    try {
      const contents = await (this.host ? this.host.floqixFolder(this.project, this.app) : this.local().prepare());
      this.own = contents !== undefined;
      return contents;
    } catch (error) {
      if (!this.isReachable()) return undefined;
      this.own = false;
      console.error(`Couldn't make ${FloqixFolder.NAME} in ${this.project}: ${ProjectFloqixFolder.wordsOf(error)}`);
      return undefined;
    }
  }

  // Copies customization there, and says how the copy then is.
  private async put(customization: Customization) {
    try {
      return await this.write(customization.id, await customization.copies());
    } catch (error) {
      return this.copyIn(CopyStates.UNCOPIABLE, customization.id, ProjectFloqixFolder.wordsOf(error));
    }
  }

  // Writes copies there, of what has the ID id, and says how the copy then is, and doesn't reject.
  private async write(id: string, copies: CustomizationCopies) {
    try {
      await (this.host ? this.host.copyToFloqixFolder(this.project, this.app, copies) : this.local().write(copies));
    } catch (error) {
      if (!this.isReachable()) return this.copyIn(CopyStates.OFFLINE, id);
      this.problems.set(id, ProjectFloqixFolder.wordsOf(error));
      return this.copyIn(CopyStates.FAILED, id, this.problems.get(id));
    }
    this.problems.delete(id);
    this.toRenew.delete(id);
    this.uncopied.delete(id);
    const now = Date.now();
    this.writtenAt.set(id, now);
    this.syncedAt.set(id, now);
    return this.copyIn(CopyStates.SYNCED, id);
  }

  // Says how the copy of each of customizations is, by the copies found there, or why there's no
  // telling, which then goes for each.
  private async checkAll(customizations: Customization[]) {
    const each = (state: CopyState, problem?: string) => customizations.map(({ id }) => this.copyIn(state, id, problem));
    try {
      const { copies, unavailable = '' } = await this.found(customizations.map(({ id }) => id));
      // Why they can't be told is a state's text already.
      if (!copies) return each(CopyStates.of(unavailable));
      const checked: CheckedCopy[] = [];
      for (const customization of customizations) checked.push(await this.compared(customization, copies.find(({ id }) => id === customization.id)));
      return checked;
    } catch (error) {
      return this.isReachable() ? each(CopyStates.FAILED, ProjectFloqixFolder.wordsOf(error)) : each(CopyStates.OFFLINE);
    }
  }

  // The copies there whose IDs are in ids, or why they can't be told.
  private async found(ids: string[]): Promise<FoundCopies> {
    return this.host ? this.host.floqixFolderCopies(this.project, this.app, ids) : this.local().copies(ids);
  }

  // Remembers when the copy with the ID id was last synced (writtenAt), or that nobody knows.
  private remember(id: string, writtenAt?: string) {
    if (writtenAt === undefined) this.syncedAt.delete(id);
    else this.syncedAt.set(id, Date.parse(writtenAt));
  }

  // Says how the copy of customization is, as it was found there (found), or with none found. One
  // that couldn't be written the last time says so, unless it's the same as yours after all.
  private async compared(customization: Customization, found?: FoundCopy) {
    const { id } = customization;
    this.remember(id, found?.writtenAt);
    try {
      const state = await customization.stateOf(found);
      if (state === CopyStates.SYNCED) this.problems.delete(id);
      const problem = this.problems.get(id);
      return this.copyIn(problem === undefined ? state : CopyStates.FAILED, id, problem);
    } catch (error) {
      return this.copyIn(CopyStates.UNCOPIABLE, id, ProjectFloqixFolder.wordsOf(error));
    }
  }

  // The copy with the ID id, in state, with when it was last synced, where that's known, and what
  // went wrong (problem), where something did.
  private copyIn(state: CopyState, id: string, problem?: string): CheckedCopy {
    const syncedAt = this.syncedAt.get(id);
    return { id, state: state.text, ...(syncedAt !== undefined && { syncedAt }), ...(problem !== undefined && { problem }) };
  }

  // The folder itself, on the local machine.
  private local() {
    return new FloqixFolder(this.project, this.app);
  }

  private isReachable() {
    return this.host === undefined || this.host.status() === 'connected';
  }

  // What error says went wrong.
  private static wordsOf(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
