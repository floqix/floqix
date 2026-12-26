// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what Claude would have in a session on a task (see TaskCustomizations), read
// from what a claude started in the task's project's folder says (see CustomizationsLookup).
// Nothing promises the shape of what it says, so each field is checked before use.
import type { ProjectMcpServer, ProjectPlugin, SlashCommand, TaskCustomizations } from '../../../../../lib/bridge.ts';
import type { ClaudeMcpServer } from '../../../../../lib/interfaces/ClaudeMcpServer.main.ts';
import { McpServerConfig } from '../../../../../lib/mcpServerConfig.main.ts';
import type { InitializeReply } from '../../../../../lib/claude-client/interfaces/InitializeReply.main.ts';
import type { McpStatusReply } from '../../../../../lib/claude-client/interfaces/McpStatusReply.main.ts';
import type { PluginsReply } from '../../../../../lib/claude-client/interfaces/PluginsReply.main.ts';
import type { SettingsReply } from '../../../../../lib/claude-client/interfaces/SettingsReply.main.ts';
import { SlashCommandReplies } from '../slashCommandReplies.main.ts';

export class CustomizationReplies {
  // Where claude says a skill in the project's own .claude/skills comes from.
  private static readonly PROJECT_SKILL = 'project';

  // The settings that hold for the project, as claude names them: its own, in
  // .claude/settings.json, and yours for it alone, in .claude/settings.local.json.
  private static readonly PROJECT_SETTINGS = new Set<unknown>(['projectSettings', 'localSettings']);

  // The scopes of the project's MCP servers, as claude names them: its own, in .mcp.json,
  // and yours for it alone, in your settings.
  private static readonly PROJECT_SCOPES = new Set<unknown>(['project', 'local']);

  // What the name of a plugin's MCP server starts with, before the plugin's name, such as
  // plugin:chart-tools:charts.
  private static readonly PLUGIN_SERVER = 'plugin:';

  // The IDs of the plugins that the project's settings enable, such as chart-tools@acme,
  // from what claude says of its settings (settings), installed or not.
  static enabledPlugins(settings: SettingsReply | undefined): string[] {
    return CustomizationReplies.objectsIn(settings?.sources)
      .filter(({ source }) => CustomizationReplies.PROJECT_SETTINGS.has(source))
      .flatMap((source) => Object.entries(CustomizationReplies.objectOf(CustomizationReplies.objectOf(source.settings).enabledPlugins)))
      .filter(([, enabled]) => enabled !== false)
      .map(([id]) => id);
  }

  // What Claude has, from what claude says as it initializes (start), of its settings
  // (settings), of its MCP servers (status) and of the plugins that loaded (loaded). Of
  // the commands, a message can use the skills and the plugins' skills, but not Claude
  // Code's own commands or MCP servers' prompts, so only those are skills here.
  static customizations(start: InitializeReply, settings: SettingsReply | undefined, status: McpStatusReply | undefined, loaded: PluginsReply | undefined): TaskCustomizations {
    const skills = SlashCommandReplies.commandsOf(start.commands).filter(({ kind }) => kind === 'skill' || kind === 'plugin');
    const plugins = CustomizationReplies.projectPlugins(loaded, CustomizationReplies.enabledPlugins(settings));
    const mcpServers = CustomizationReplies.projectMcpServers(status, plugins);
    return { skills, project: { skills: CustomizationReplies.projectSkills(start, skills, plugins), mcpServers, plugins } };
  }

  // The plugins that loaded, of those with the IDs enabled.
  private static projectPlugins(loaded: PluginsReply | undefined, enabled: string[]): ProjectPlugin[] {
    const plugins = CustomizationReplies.objectsIn(loaded?.plugins).flatMap(({ name, source }) =>
      typeof name === 'string' && typeof source === 'string' && enabled.includes(source) ? [{ name, marketplace: source.slice(source.lastIndexOf('@') + 1) }] : [],
    );
    return CustomizationReplies.byName(plugins);
  }

  // The skills, of those Claude has (skills), that are in the project's .claude/skills or
  // come with one of its plugins.
  private static projectSkills(start: InitializeReply, skills: SlashCommand[], plugins: ProjectPlugin[]) {
    const own = new Set(CustomizationReplies.objectsIn(start.commands).flatMap(({ name, source }) => (source === CustomizationReplies.PROJECT_SKILL ? [name] : [])));
    return CustomizationReplies.byName(skills.filter(({ name }) => own.has(name) || CustomizationReplies.isOfPlugin(name, plugins)));
  }

  // The MCP servers claude reports (status) that are the project's or come with one of its
  // plugins, but for those you've disabled there, which Claude hasn't. claude names each
  // before it has connected to it.
  private static projectMcpServers(status: McpStatusReply | undefined, plugins: ProjectPlugin[]): ProjectMcpServer[] {
    const servers = CustomizationReplies.objectsIn(status?.mcpServers).flatMap((report) => {
      // What claude reports of a server: each field is checked before use.
      const server = report as ClaudeMcpServer;
      const name = CustomizationReplies.projectServerName(server, plugins);
      return name === undefined || server.status === 'disabled' ? [] : [{ name, runs: McpServerConfig.runs(server.config) }];
    });
    return CustomizationReplies.byName(servers);
  }

  // What server goes by among the project's: its name, or a plugin's as its skills' names
  // are, with the plugin's name first; or undefined when it isn't one of them.
  private static projectServerName({ name, scope }: ClaudeMcpServer, plugins: ProjectPlugin[]) {
    if (typeof name !== 'string') return undefined;
    if (CustomizationReplies.PROJECT_SCOPES.has(scope)) return name;
    const ofPlugin = name.startsWith(CustomizationReplies.PLUGIN_SERVER) ? name.slice(CustomizationReplies.PLUGIN_SERVER.length) : '';
    return CustomizationReplies.isOfPlugin(ofPlugin, plugins) ? ofPlugin : undefined;
  }

  // Whether name is that of something one of plugins gives, such as chart-tools:make-chart.
  private static isOfPlugin(name: string, plugins: ProjectPlugin[]) {
    return plugins.some((plugin) => name.startsWith(`${plugin.name}:`));
  }

  private static byName<Item extends { name: string }>(items: Item[]) {
    return items.toSorted((a, b) => a.name.localeCompare(b.name));
  }

  // The objects in a list claude gave (list), or none when it isn't a list.
  private static objectsIn(list: unknown) {
    return Array.isArray(list) ? list.map((each: unknown) => CustomizationReplies.objectOf(each)) : [];
  }

  // An object claude gave (value), or an empty one when it isn't an object.
  private static objectOf(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null ? { ...value } : {};
  }
}
