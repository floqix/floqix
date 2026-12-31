import type { McpServer, Plugin, Skill } from '../../../lib/bridge.ts';

// The line under the name of a skill, an MCP server or a plugin, the same in the Skills page's list
// (SkillRow, McpServerRow and PluginRow) and on a project's page (SwitchRow): what it's for, or what
// says as much of it. The tests run it in Node, which finds our files by their paths, with .ts.
export class CustomizationLines {
  // What the skill is for, or, once its folder has gone, that it has.
  static ofSkill({ description, missing }: Skill) {
    if (missing) return "Its folder isn't there anymore.";
    return description || 'Its SKILL.md has no description.';
  }

  // What the server is for, when the app knows, as for a system MCP server; or else what it runs,
  // its command or its URL; or else where it comes from.
  static ofMcpServer({ description, runs, place }: McpServer) {
    return description || runs || place;
  }

  // What the plugin is for, or else its ID.
  static ofPlugin({ description, id }: Plugin) {
    return description || id;
  }
}
