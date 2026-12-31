import type { FloqixFolderContents } from './FloqixFolderContents.ts';

// The copies that a claude is to load as it starts, by their names (see FloqixFolder.argsToLoad),
// with the folder of the project whose .floqix folder they're in, an absolute path, and the ID of the
// app that names them, as only that app's count (see CopyRecords).
export interface CopiesToLoad extends FloqixFolderContents {
  folder: string;
  app: string;
}
