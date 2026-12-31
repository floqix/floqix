// Something you've added to Claude that a project's page has a switch for (see ProjectSkillsTab): a
// skill, an MCP server or a plugin, by the ID that the project keeps its switch by (id; see
// ProjectSwitches), with its name and the line under that (line). Floqix copies all but your
// claude.ai connectors to the project (isCopied). What Claude has in no session, wherever its switch
// is, isn't available (isAvailable), such as a skill whose folder has gone, or a plugin that's
// disabled in Claude Code.
export interface SwitchableCustomization {
  id: string;
  name: string;
  line: string;
  isCopied: boolean;
  isAvailable: boolean;
}
