// A copy in a project's .floqix folder, with what it holds now: its ID, which is its kind and its
// name, such as skills/deploy, plugins/review@acme or mcpServers/github, and the hash of what it holds
// (see CopyHash), left out when its files can't all be read, as when one is a link to somewhere else.
export interface HashedCopy {
  id: string;
  hash?: string;
}
