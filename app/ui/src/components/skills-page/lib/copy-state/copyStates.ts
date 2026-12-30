import { CheckingCopyState } from './checkingCopyState.ts';
import type { CopyState } from './copyState.ts';
import { DifferentCopyState } from './differentCopyState.ts';
import { EditedCopyState } from './editedCopyState.ts';
import { FailedCopyState } from './failedCopyState.ts';
import { MissingCopyState } from './missingCopyState.ts';
import { NoFolderCopyState } from './noFolderCopyState.ts';
import { OffCopyState } from './offCopyState.ts';
import { OfflineCopyState } from './offlineCopyState.ts';
import { OlderCopyState } from './olderCopyState.ts';
import { OutdatedHostCopyState } from './outdatedHostCopyState.ts';
import { SyncedCopyState } from './syncedCopyState.ts';
import { SyncingCopyState } from './syncingCopyState.ts';
import { UncopiableCopyState } from './uncopiableCopyState.ts';

// Every CopyState, each made once, so that a copy's state is told by which it is, as in
// copy.state === CopyStates.SYNCED, and the one that a CheckedCopy's state names.
export class CopyStates {
  static readonly SYNCED: CopyState = new SyncedCopyState();
  static readonly OLDER: CopyState = new OlderCopyState();
  static readonly EDITED: CopyState = new EditedCopyState();
  static readonly DIFFERENT: CopyState = new DifferentCopyState();
  static readonly MISSING: CopyState = new MissingCopyState();
  static readonly FAILED: CopyState = new FailedCopyState();
  static readonly UNCOPIABLE: CopyState = new UncopiableCopyState();
  static readonly OFFLINE: CopyState = new OfflineCopyState();
  static readonly OUTDATED_HOST: CopyState = new OutdatedHostCopyState();
  static readonly NO_FOLDER: CopyState = new NoFolderCopyState();
  static readonly OFF: CopyState = new OffCopyState();
  static readonly CHECKING: CopyState = new CheckingCopyState();
  static readonly SYNCING: CopyState = new SyncingCopyState();

  private static readonly ALL = [
    CopyStates.SYNCED,
    CopyStates.OLDER,
    CopyStates.EDITED,
    CopyStates.DIFFERENT,
    CopyStates.MISSING,
    CopyStates.FAILED,
    CopyStates.UNCOPIABLE,
    CopyStates.OFFLINE,
    CopyStates.OUTDATED_HOST,
    CopyStates.NO_FOLDER,
    CopyStates.OFF,
    CopyStates.CHECKING,
    CopyStates.SYNCING,
  ];

  // The state whose text is text, or CHECKING for text that names none, as nothing's known then.
  static of(text: string) {
    return CopyStates.ALL.find((state) => state.text === text) ?? CopyStates.CHECKING;
  }
}
