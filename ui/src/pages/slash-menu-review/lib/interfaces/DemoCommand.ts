// A command the demos list, as claude's answer to the initialize request gives it: its
// name, without the slash; what it does (description); what it takes after its name
// (argumentHint), such as <file>; other names that run it (aliases); and what it is
// (kind), which the app works out, as claude doesn't say where a command comes from:
// one of Claude Code's own (builtin), a skill, a plugin's skill (plugin, named
// plugin:skill) or an MCP server's prompt (mcp). place is where a skill is, which only
// the Skills page knows: installed in this session, personal, the project's, or on the
// Skills page but not installed here (notInstalled).
export interface DemoCommand {
  name: string;
  description: string;
  argumentHint?: string;
  aliases?: string[];
  kind: 'builtin' | 'skill' | 'plugin' | 'mcp';
  place?: 'session' | 'personal' | 'project' | 'notInstalled';
}
