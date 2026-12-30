import type { FoundCopy } from './FoundCopy.ts';

// The copies in a project's .floqix folder, each as it is there now, none while there's no such
// folder (copies), or why that can't be told (unavailable): the project's own folder isn't there
// (no-folder). It has one or the other (see FloqixFolder.copies).
export interface FoundCopies {
  copies?: FoundCopy[];
  unavailable?: string;
}
