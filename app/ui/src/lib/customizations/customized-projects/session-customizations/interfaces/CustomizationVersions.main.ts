// The version of each skill, plugin and MCP server that a claude was given as it started (see
// SessionCopies), by its ID (see CustomizationIds): the hash of its files, or of its config.
export interface CustomizationVersions {
  [id: string]: string;
}
