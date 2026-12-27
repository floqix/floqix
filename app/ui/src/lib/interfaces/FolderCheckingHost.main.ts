import type { FolderFound } from '../../../../host/src/projectFolder.ts';

// A host's client that checks a folder there (see HostClient): what New project's check of a
// project's folder on a host needs of it (see HostFolder). It finds what's there, or
// 'unknown' where the host server can't say.
export interface FolderCheckingHost {
  checkFolder(folder: string): Promise<FolderFound | 'unknown'>;
}
