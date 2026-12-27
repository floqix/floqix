import type { Plugin, PluginContents, PluginNamedContents } from '@/lib/bridge';

// What the Skills page says of a plugin, in words: on its row, what it's for and whether
// it's enabled; in its details, what its state means, where Claude has it and what it
// gives Claude; in the dialog that asks before it's uninstalled, what that does; and on the
// line that folds away the plugins built into Claude Code, how many there are.
export class PluginWords {
  // What the plugins built into Claude Code are, said over them once they're unfolded.
  static readonly BUILT_IN = "They're built into Claude Code. Each can be enabled or disabled, but not uninstalled.";

  // When a change to a plugin reaches Claude, said under its state.
  static readonly WHEN_CHANGES_APPLY = 'A change applies to the sessions Claude Code starts from now on, in Floqix and in a terminal. One already running keeps what it had.';

  // The kinds of thing a plugin gives Claude, in the order its details list them, each
  // with what the page calls one and several.
  private static readonly KINDS: { key: keyof PluginNamedContents; one: string; many: string }[] = [
    { key: 'skills', one: 'skill', many: 'skills' },
    { key: 'commands', one: 'command', many: 'commands' },
    { key: 'agents', one: 'subagent', many: 'subagents' },
    { key: 'mcpServers', one: 'MCP server', many: 'MCP servers' },
  ];

  // The line under a plugin's name on its row: what it's for, or else its ID.
  static line(plugin: Plugin) {
    return plugin.description || plugin.id;
  }

  // What a plugin's row says at its right: whether Claude Code loads it.
  static status(plugin: Plugin) {
    return plugin.enabled ? 'Enabled' : 'Disabled';
  }

  // What a plugin's state means, as its details say it.
  static state(plugin: Plugin) {
    const managed = plugin.locked ? " Your organization manages it, so it can't be changed here." : '';
    if (plugin.enabled) return `Enabled, so Claude Code loads it.${managed}`;
    return `Disabled, so Claude Code doesn't load it.${managed}`;
  }

  // Where Claude has a plugin, by which settings install it.
  static whereClaudeUsesIt(plugin: Plugin) {
    if (plugin.builtIn) return 'Claude has it in every session, as it comes with Claude Code.';
    if (plugin.scope === 'managed') return "Claude has it in every session, as your organization's managed settings install it.";
    if (plugin.scope === 'project') return 'Claude has it in sessions in your home folder, as its .claude/settings.json installs it.';
    if (plugin.scope === 'local') return 'Claude has it in sessions in your home folder, as your Claude Code settings install it for that folder alone.';
    return 'Claude has it in every session, as your Claude Code settings install it.';
  }

  // What a plugin gives Claude, kind by kind, each with its names, leaving out the kinds it
  // has none of.
  static contents(contents: PluginContents) {
    return PluginWords.KINDS.filter((kind) => contents[kind.key].length > 0).map((kind) => ({
      title: `${kind.many[0].toUpperCase()}${kind.many.slice(1)} (${contents[kind.key].length})`,
      names: contents[kind.key],
    }));
  }

  // Whether a plugin gives Claude anything the page can name.
  static hasContents(contents: PluginContents) {
    return contents.hooks || PluginWords.KINDS.some((kind) => contents[kind.key].length > 0);
  }

  // What the dialog asks before plugin is uninstalled.
  static uninstallQuestion(plugin: Plugin) {
    return `Uninstall ${plugin.name}?`;
  }

  // What follows from uninstalling plugin, said under the question.
  static uninstallOutcome(plugin: Plugin) {
    return `Claude Code uninstalls it, so Claude won't have it in the sessions it starts from now on, in Floqix or in a terminal. To have it again, install it with claude plugin install ${plugin.id}.`;
  }

  // The line that folds away the plugins built into Claude Code, such as "9 built-in
  // plugins".
  static builtInPlugins(count: number) {
    return count === 1 ? '1 built-in plugin' : `${count} built-in plugins`;
  }
}
