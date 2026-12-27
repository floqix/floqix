// A tab of the Skills page, for one kind of customization that it lists: skills
// (SkillsTab), MCP servers (McpServersTab) or plugins (PluginsTab). Each carries its value
// in the page's Radix Tabs, what the page says under its title while it's open, and what
// its search says. CustomizationTabs has one of each.
export abstract class CustomizationTab {
  // Its value in the page's Radix Tabs.
  abstract readonly value: string;
  // What the page says under its title while it's open.
  abstract readonly line: string;
  // What its search says (see ToolbarSearch).
  abstract readonly searchLabel: string;
}
