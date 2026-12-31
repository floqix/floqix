import { CopyState } from './copyState.ts';

// A copy that isn't the same as yours, which a resync puts right. Its orange is that of an MCP
// server that needs you to sign in.
export abstract class OutOfSyncCopyState extends CopyState {
  readonly label = 'Out of sync';
  override readonly labelTone = 'font-medium text-warning';
  override readonly needsResync = true;
}
