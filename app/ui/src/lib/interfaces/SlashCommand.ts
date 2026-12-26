// A slash command the chat's claude has, as the text box's menu lists it (see SlashMenu):
// its name, without the slash, such as compact or github:open-pr; what it does
// (description); what it takes after its name (argumentHint), such as <file>, or ''; the
// other names that run it (aliases); and what it is (kind): one that comes with Claude
// Code (builtin), a skill, a plugin's skill (plugin) or an MCP server's prompt (mcp).
export interface SlashCommand {
  name: string;
  description: string;
  argumentHint: string;
  aliases: string[];
  kind: 'builtin' | 'skill' | 'plugin' | 'mcp';
}
