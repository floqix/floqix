import type { HashedCopy } from './HashedCopy.ts';

// A copy in a project's .floqix folder, as it is there now (see FloqixFolder.copies), with what
// Floqix's record of it says (see CopyRecords): when it was last written, an ISO date (writtenAt), and
// whether it has been changed since (edited).
export interface FoundCopy extends HashedCopy {
  writtenAt: string;
  edited: boolean;
}
