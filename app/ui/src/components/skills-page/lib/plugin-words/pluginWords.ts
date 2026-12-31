import type { Plugin, PluginContents } from '@/lib/bridge';
import { CopiedIds } from '@/components/skills-page/lib/copiedIds';
import { PluginScopes } from '@/components/skills-page/lib/plugin-words/plugin-scope/pluginScopes';

// What the Skills page says of a plugin, in words: on its row, whether it's enabled,
// disabled or failed to load; on its page, what its state means, where Claude has it and
// what it gives Claude; in the dialog that asks before it's uninstalled, what that does;
// and on the line that folds away the plugins built into Claude Code, how many there are.
export class PluginWords {
  // What stands in place of your plugins, here and on a project's page, while claude is first asked
  // which it has.
  static readonly ASKING = 'Asking Claude Code which plugins it has…';

  // What the plugins built into Claude Code are, said over them once they're unfolded.
  static readonly BUILT_IN = "They're built into Claude Code. Each can be enabled or disabled, but not uninstalled.";

  // When a change to a plugin reaches Claude, said under its state.
  static readonly WHEN_CHANGES_APPLY = 'A change applies to the sessions Claude Code starts from now on, in Floqix and in a terminal. One already running keeps what it had.';

  // The kinds of thing a plugin gives Claude, in the order its page lists them, each
  // with a plugin's names of that kind and what the page calls one and several.
  private static readonly KINDS: { names: (contents: PluginContents) => string[]; one: string; many: string }[] = [
    { names: (contents) => contents.skills, one: 'skill', many: 'skills' },
    { names: (contents) => contents.commands, one: 'command', many: 'commands' },
    { names: (contents) => contents.agents, one: 'subagent', many: 'subagents' },
    { names: (contents) => contents.mcpServers, one: 'MCP server', many: 'MCP servers' },
  ];

  // Why Claude Code couldn't load a plugin, or part of it, each reason in claude's words:
  // none when it could, or while the plugin is disabled, as Claude Code doesn't load it then.
  static loadErrors(plugin: Plugin) {
    return plugin.enabled ? (plugin.loadErrors ?? []) : [];
  }

  // Whether Claude Code couldn't load a plugin, or part of it. claude doesn't say which.
  static failed(plugin: Plugin) {
    return PluginWords.loadErrors(plugin).length > 0;
  }

  // What a plugin's row says at its right: whether Claude Code loads it, or, in the word an
  // MCP server's row has for one that doesn't connect, that it couldn't.
  static status(plugin: Plugin) {
    if (PluginWords.failed(plugin)) return 'Failed';
    return plugin.enabled ? 'Enabled' : 'Disabled';
  }

  // What a plugin's state means, as its page says it, over why Claude Code couldn't load
  // it when it failed (see loadErrors).
  static state(plugin: Plugin) {
    const managed = plugin.locked ? " Your organization manages it, so it can't be changed here." : '';
    if (PluginWords.failed(plugin)) return `Enabled, but Claude Code couldn't load it, or part of it.${managed}`;
    if (plugin.enabled) return `Enabled, so Claude Code loads it.${managed}`;
    return `Disabled, so Claude Code doesn't load it.${managed}`;
  }

  // Where Claude has a plugin, by which settings install it.
  static whereClaudeUsesIt(plugin: Plugin) {
    if (plugin.builtIn) return 'Claude has it in every session, as it comes with Claude Code.';
    return PluginScopes.of(plugin.scope).whereClaudeHasIt;
  }

  // What a plugin gives Claude, kind by kind, each with its names, leaving out the kinds it
  // has none of.
  static contents(contents: PluginContents) {
    return PluginWords.KINDS.filter((kind) => kind.names(contents).length > 0).map((kind) => ({
      title: `${kind.many[0].toUpperCase()}${kind.many.slice(1)} (${kind.names(contents).length})`,
      names: kind.names(contents),
    }));
  }

  // Whether a plugin gives Claude anything the page can name.
  static hasContents(contents: PluginContents) {
    return contents.hooks || PluginWords.KINDS.some((kind) => kind.names(contents).length > 0);
  }

  // What the dialog asks before plugin is uninstalled.
  static uninstallQuestion(plugin: Plugin) {
    return `Uninstall ${plugin.name}?`;
  }

  // What follows from uninstalling plugin, said under the question.
  static uninstallOutcome(plugin: Plugin) {
    const copies = CopiedIds.ofPlugin(plugin) ? ' The copies in your projects stay.' : '';
    return `Claude Code uninstalls it, so Claude won't have it in the sessions it starts from now on, in Floqix or in a terminal.${copies} To have it again, install it with claude plugin install ${plugin.id}.`;
  }

  // The line that folds away the plugins built into Claude Code, such as "9 built-in
  // plugins".
  static builtInPlugins(count: number) {
    return count === 1 ? '1 built-in plugin' : `${count} built-in plugins`;
  }
}
