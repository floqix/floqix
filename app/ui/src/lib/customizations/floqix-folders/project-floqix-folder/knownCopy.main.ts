import { CopyStates } from '../../../copy-state/copyStates.ts';
import type { CopyState } from '../../../copy-state/copyState.ts';
import type { CheckedCopy } from '../../../bridge.ts';

// What the app knows of one copy in a project's .floqix folder, that of what has the ID id, from what
// it has seen of it since the app started (see ProjectFloqixFolder): whether it's to be written anew,
// whether it couldn't be copied, when it was last synced, to say so while the app can't reach the
// host, and why it couldn't be written, until it has been.
export class KnownCopy {
  private readonly id: string;
  // Whether it's to be written anew, whether the folder has it or not, until it has been.
  private toRenew = false;
  // Whether it couldn't be copied there, and the folder has none of it from before.
  private uncopied = false;
  // When it was last synced, as last seen, a Date.now() time.
  private syncedAt?: number;
  // When the app last wrote it, a Date.now() time, as when it was last synced can be by the host's
  // clock, which may differ from this one.
  private writtenAt?: number;
  // Why it couldn't be written the last time, when it couldn't.
  private problem?: string;

  constructor(id: string) {
    this.id = id;
  }

  // Has it written anew, when the folder is next filled.
  renew() {
    this.toRenew = true;
  }

  // Whether it's to be written anew.
  isToRenew() {
    return this.toRenew;
  }

  // Remembers that it couldn't be copied there, where the folder has none of it from before.
  notCopied() {
    this.uncopied = true;
  }

  // Whether the folder has none of it because it couldn't be copied.
  isUncopied() {
    return this.uncopied;
  }

  // Remembers that the app has written it just now.
  written() {
    this.problem = undefined;
    this.toRenew = false;
    this.uncopied = false;
    this.writtenAt = Date.now();
    this.syncedAt = this.writtenAt;
  }

  // Whether the app has written it after the time since, a Date.now() time.
  wasWrittenAfter(since: number) {
    return this.writtenAt !== undefined && this.writtenAt > since;
  }

  // Remembers why it couldn't be written (problem).
  notWritten(problem: string) {
    this.problem = problem;
  }

  // Remembers that the folder no longer has it.
  deleted() {
    this.syncedAt = undefined;
  }

  // Remembers when it was last synced (writtenAt), as found there, or that nobody knows, as with none
  // found.
  found(writtenAt?: string) {
    this.syncedAt = writtenAt === undefined ? undefined : Date.parse(writtenAt);
  }

  // How it is, once it's been compared with yours and is in state. One that couldn't be written the
  // last time says so, unless it's the same as yours after all.
  compared(state: CopyState) {
    if (state === CopyStates.SYNCED) this.problem = undefined;
    return this.problem === undefined ? this.in(state) : this.in(CopyStates.FAILED, this.problem);
  }

  // How it is, in state, with when it was last synced, where that's known, and what went wrong
  // (problem), where something did.
  in(state: CopyState, problem?: string): CheckedCopy {
    return { id: this.id, state: state.text, ...(this.syncedAt !== undefined && { syncedAt: this.syncedAt }), ...(problem !== undefined && { problem }) };
  }
}
