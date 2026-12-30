import { DangerTriangle } from '@mynaui/icons-react';
import { CopyState } from './copyState';

// The copy isn't the same as the skill, and a resync puts that right. Its triangle and its orange
// are those of an MCP server that needs you to sign in.
export abstract class OutOfSyncState extends CopyState {
  readonly label = 'Out of sync';
  readonly Icon = DangerTriangle;
  readonly iconTone = 'text-warning';
  override readonly labelTone = 'font-medium text-warning';
  override readonly needsResync = true;
}
