// A copy in a project's .floqix folder, as it is there now (see FloqixFolder.copies): its ID, which
// is its kind and its name, such as skills/deploy, plugins/review@acme or mcpServers/github; the
// hash of what it holds (see CopyHash), left out when its files can't all be read, as when one is
// a link to somewhere else; and where Floqix has a record of writing it, when that was, an ISO
// date (writtenAt), and whether it has been changed since (edited).
export interface FoundCopy {
  id: string;
  hash?: string;
  writtenAt?: string;
  edited?: boolean;
}
