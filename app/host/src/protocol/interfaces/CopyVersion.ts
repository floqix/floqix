// A version of a skill or a plugin, as a host may have a copy of it (see CopiesFolder): what the copy is
// called, which is the skill's folder's name or the plugin's ID, and the hash of its files (see
// CopyHash), which tells it from the versions before it.
export interface CopyVersion {
  name: string;
  hash: string;
}
