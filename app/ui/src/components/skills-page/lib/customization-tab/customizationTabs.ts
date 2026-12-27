import type { CustomizationTab } from './customizationTab';
import { McpServersTab } from './mcpServersTab';
import { PluginsTab } from './pluginsTab';
import { SkillsTab } from './skillsTab';

// The Skills page's tabs (see CustomizationTab), each made once, so that the page tells
// which one is open by which it is, as in tab === CustomizationTabs.SKILLS.
export class CustomizationTabs {
  static readonly SKILLS: CustomizationTab = new SkillsTab();
  static readonly MCP_SERVERS: CustomizationTab = new McpServersTab();
  static readonly PLUGINS: CustomizationTab = new PluginsTab();

  private static readonly ALL = [CustomizationTabs.SKILLS, CustomizationTabs.MCP_SERVERS, CustomizationTabs.PLUGINS];

  // The tab whose value in the page's Radix Tabs is value, if any.
  static of(value: string) {
    return CustomizationTabs.ALL.find((tab) => tab.value === value);
  }
}
