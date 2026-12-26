import type { ProjectCustomizations, ProjectPlugin } from '../../../../../lib/bridge.ts';

// What a task's page says, in words, of what its project gives Claude: on the line beside
// the project, how many skills, MCP servers and plugins, and on a plugin's card, what it is.
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class CustomizationWords {
  // How many of each a project gives Claude, such as "4 skills · 2 MCP servers · 1 plugin",
  // leaving out what it gives none of, or '' for a project that gives none at all.
  static counts({ skills, mcpServers, plugins }: ProjectCustomizations) {
    const counts = [
      CustomizationWords.count(skills.length, 'skill'),
      CustomizationWords.count(mcpServers.length, 'MCP server'),
      CustomizationWords.count(plugins.length, 'plugin'),
    ];
    return counts.filter((count) => count !== '').join(' · ');
  }

  // What plugin is, where it comes from and which of the project's skills and MCP servers
  // are its own, such as "From the acme marketplace, with 1 skill and 1 MCP server."
  static ofPlugin(plugin: ProjectPlugin, { skills, mcpServers }: ProjectCustomizations) {
    const ownOf = (items: { name: string }[]) => items.filter(({ name }) => name.startsWith(`${plugin.name}:`)).length;
    const own = [CustomizationWords.count(ownOf(skills), 'skill'), CustomizationWords.count(ownOf(mcpServers), 'MCP server')];
    const given = own.filter((count) => count !== '').join(' and ');
    return `From the ${plugin.marketplace} marketplace${given && `, with ${given}`}.`;
  }

  private static count(count: number, one: string) {
    if (count === 0) return '';
    return count === 1 ? `1 ${one}` : `${count} ${one}s`;
  }
}
