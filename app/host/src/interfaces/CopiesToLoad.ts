import type { FloqixFolderContents } from './FloqixFolderContents.ts';

// The copies that a claude is to load as it starts, by their names (see FloqixFolder.argsToLoad),
// and the folder of the project whose .floqix folder they're in, an absolute path.
export interface CopiesToLoad extends FloqixFolderContents {
  folder: string;
}
