// What a project's .floqix folder has copies of (see FloqixFolder): the skills, by their
// folders' names, the plugins, by their IDs, and the MCP servers, by their names.
export interface FloqixFolderContents {
  skills: string[];
  plugins: string[];
  mcpServers: string[];
}
