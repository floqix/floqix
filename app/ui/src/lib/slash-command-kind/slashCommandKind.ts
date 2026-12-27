// What a slash command is, as the menus that list one read a SlashCommand's kind (see
// SlashCommand): one that comes with Claude Code (BuiltinSlashCommandKind), a skill
// (SkillSlashCommandKind), a plugin's skill (PluginSlashCommandKind) or an MCP server's
// prompt (McpSlashCommandKind). SlashCommandKinds turns a kind's text into its value.
export abstract class SlashCommandKind {
  // The kind as a SlashCommand's kind has it, such as builtin.
  abstract readonly text: string;

  // What a command of this kind is, as its row in the text box's slash menu and in a
  // task's skill menu says it at its end (see SlashCommandRow), and as a skill's card says
  // it (see SkillDetails in task-editor), as claude says no more of where it comes from.
  abstract readonly label: string;
}
