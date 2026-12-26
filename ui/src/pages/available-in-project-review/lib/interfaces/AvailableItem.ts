// A skill, an MCP server or a plugin (kind) that Claude has in a task's project, as the
// demos list it, with only what claude, or the plugin's own folder, says of each: its name,
// a skill's without the slash you name it with, and its description, what a skill or a
// plugin is for, or, as claude doesn't say what a server is for, the command or URL it runs.
// own says that the project itself brings it, such as from its .claude/skills or its
// .mcp.json, rather than that every project has it. tools are the names of those a server
// gives Claude once it's connected. detail is what the end of its row says: how many tools
// a server has, or what a plugin gives Claude. state is set on a server Claude can't use now,
// as claude is still connecting to it, it waits for you to sign in, or it failed to connect,
// with why, and what to do about it (help).
export interface AvailableItem {
  kind: 'skill' | 'server' | 'plugin';
  name: string;
  description: string;
  own: boolean;
  tools?: string[];
  detail?: string;
  state?: 'connecting' | 'needs-sign-in' | 'failed';
  help?: string;
}
