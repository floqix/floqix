// What you've added to Claude, as a project's page lists it, with a switch for each (see
// SwitchableCustomization). The tests run it in Node, which finds our files by their paths, with .ts.
import type { McpServer, Plugin, Skill } from '../../../../../lib/bridge.ts';
import { CopiedIds } from '../../../../skills-page/lib/copiedIds.ts';
import { CustomizationIds } from '../../../../skills-page/lib/customizationIds.ts';
import { CustomizationLines } from '../../../../skills-page/lib/customizationLines.ts';
import type { SwitchableCustomization } from './SwitchableCustomization.ts';

export class SwitchableCustomizations {
  // Where an MCP server that has a switch comes from (see McpServer): your own Claude Code settings,
  // or your claude.ai account. A plugin's go with the plugin, and your organization's stay on.
  private static readonly SERVER_SCOPES = ['user', 'claude.ai'];

  private static readonly DISABLED = "It's disabled in Claude Code. Enable it on the Skills page.";

  // Your skills (skills, in the order you added them), A to Z. Those whose folders have the same name
  // share a switch, as they share a copy in the project, which is of the last one added that's there.
  static ofSkills(skills: Skill[]): SwitchableCustomization[] {
    const byId = new Map<string, Skill>();
    for (const skill of [...skills.filter(({ missing }) => missing), ...skills.filter(({ missing }) => !missing)]) byId.set(CustomizationIds.ofSkill(skill.path), skill);
    return [...byId]
      .map(([id, skill]) => ({ id, name: skill.name, line: CustomizationLines.ofSkill(skill), isCopied: !skill.missing, isAvailable: !skill.missing }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // Your MCP servers, in the order they come.
  static ofMcpServers(servers: McpServer[]): SwitchableCustomization[] {
    return servers
      .filter(({ scope }) => SwitchableCustomizations.SERVER_SCOPES.includes(scope))
      .map((server) => ({
        id: CustomizationIds.ofMcpServer(server.name),
        name: server.name,
        line: CustomizationLines.ofMcpServer(server),
        isCopied: CopiedIds.ofMcpServer(server) !== undefined,
        isAvailable: true,
      }));
  }

  // The plugins that you've installed yourself, in the order they come. One that two of Claude Code's
  // settings install is there once, enabled if it is in either.
  static ofPlugins(plugins: Plugin[]): SwitchableCustomization[] {
    const byId = new Map<string, Plugin>();
    for (const plugin of plugins) {
      const id = CopiedIds.ofPlugin(plugin);
      if (id !== undefined && !byId.get(id)?.enabled) byId.set(id, plugin);
    }
    return [...byId].map(([id, plugin]) => ({
      id,
      name: plugin.name,
      line: plugin.enabled ? CustomizationLines.ofPlugin(plugin) : SwitchableCustomizations.DISABLED,
      isCopied: true,
      isAvailable: plugin.enabled,
    }));
  }

  // Those in list whose name or line has what a search looks for (query) in it.
  static matching(list: SwitchableCustomization[], query: string) {
    const needle = query.trim().toLowerCase();
    return list.filter(({ name, line }) => `${name} ${line}`.toLowerCase().includes(needle));
  }
}
