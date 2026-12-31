// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the .floqix folder of one of your projects, wherever the project is. On the local
// machine, the app runs the host server's code for it itself (see FloqixFolder in
// app/host/src/floqix-folder/), and in a container or on an SSH host, it asks the host server
// there (see HostClient). FloqixFolders keeps each project's.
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
import type { CopyState } from '../copy-state/copyState.ts';
import { CopyStates } from '../copy-state/copyStates.ts';
import type { Customization } from './customization/customization.main.ts';

export class ProjectFloqixFolder {
  // The project's own folder, an absolute path on the machine it's on.
  private readonly project: string;
  // The app's client of the container or the SSH host it's on, or none on the local machine.
  private readonly host?: HostClient;
  // What was asked of it last, done or not, which the next waits for.
  private last: Promise<unknown> = Promise.resolve();
  // When each copy was last synced, as last seen, a Date.now() time, by the copy's ID.
  private readonly syncedAt = new Map<string, number>();
  // Why each copy that couldn't be written the last time wasn't, by the copy's ID.
  private readonly problems = new Map<string, string>();

  constructor(project: string, host?: HostClient) {
    this.project = project;
    this.host = host;
  }

  // Whether the project is on the host that client is the app's client of.
  isOn(client: HostClient) {
    return this.host === client;
  }

  // Copies those of customizations that the folder has no copy of yet, and resolves once that's
  // done. The folder is made first when it isn't there.
  copyMissing(customizations: Customization[]) {
    return this.next(() => this.copyPicked((contents) => customizations.filter((customization) => !customization.isIn(contents))));
  }

  // Copies all of customizations, each in place of any copy there by its name.
  copy(customizations: Customization[]) {
    return this.next(() => this.copyPicked(() => customizations));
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

  // Copies what pick picks, given what the folder has copies of, and logs each that couldn't be,
  // unless the app can no longer reach the host, as what's missing there is copied once it can.
  private async copyPicked(pick: (contents: FloqixFolderContents) => Customization[]) {
    const contents = await this.prepare();
    if (!contents) return;
    for (const customization of pick(contents)) {
      const { problem } = await this.put(customization);
      if (!this.isReachable()) return;
      if (problem) console.error(`Couldn't copy ${customization.name} to ${FloqixFolder.NAME} in ${this.project}: ${problem}`);
    }
  }

  // Makes the folder, unless it's there, and gives what it has copies of, or undefined when it
  // couldn't be made, which is logged as with a copy, or the host's host server is from before it
  // could make one.
  private async prepare() {
    try {
      return await (this.host ? this.host.floqixFolder(this.project) : new FloqixFolder(this.project).prepare());
    } catch (error) {
      if (this.isReachable()) console.error(`Couldn't make ${FloqixFolder.NAME} in ${this.project}: ${ProjectFloqixFolder.wordsOf(error)}`);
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
      await (this.host ? this.host.copyToFloqixFolder(this.project, copies) : new FloqixFolder(this.project).write(copies));
    } catch (error) {
      if (!this.isReachable()) return this.copyIn(CopyStates.OFFLINE, id);
      this.problems.set(id, ProjectFloqixFolder.wordsOf(error));
      return this.copyIn(CopyStates.FAILED, id, this.problems.get(id));
    }
    this.problems.delete(id);
    this.syncedAt.set(id, Date.now());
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
    return this.host ? this.host.floqixFolderCopies(this.project, ids) : new FloqixFolder(this.project).copies(ids);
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

  private isReachable() {
    return this.host === undefined || this.host.status() === 'connected';
  }

  // What error says went wrong.
  private static wordsOf(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
