// What the tests of PendingPermissions give it to compare changes with files: ProposedChanges, which
// finishes no comparison until the test says so, as one with a file on a slow host takes a while.
import os from 'node:os';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { ProposedChanges } from '../proposed-changes/proposedChanges.main.ts';

export class HeldProposedChanges extends ProposedChanges {
  private readonly released = Promise.withResolvers<void>();

  constructor() {
    super(os.tmpdir());
  }

  override async of(ask: ToolPermissionAsk) {
    await this.released.promise;
    return super.of(ask);
  }

  // Lets every comparison finish, those asked for already and any later one.
  compare() {
    this.released.resolve();
  }
}
