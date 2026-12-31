// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what Claude would have in a session on a task (see TaskCustomizations), read
// from what a claude started in the task's project's folder says (see ClaudeCustomizations).
// Nothing promises the shape of what it says, so each field is checked before use.
import type { ProjectMcpServer, ProjectPlugin, TaskCustomizations } from '../../../../../lib/bridge.ts';
import { FloqixFolder } from '../../../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { ClaudeMcpServer } from '../../../../../lib/claude-client/interfaces/ClaudeMcpServer.main.ts';
import { McpServerConfig } from '../../../../../lib/mcpServerConfig.main.ts';
import type { InitializeReply } from '../../../../../lib/claude-client/interfaces/InitializeReply.main.ts';
import type { PluginsReply } from '../../../../../lib/claude-client/interfaces/PluginsReply.main.ts';
import type { SettingsReply } from '../../../../../lib/claude-client/interfaces/SettingsReply.main.ts';
import { SlashCommandReplies } from '../slashCommandReplies.main.ts';
import type { JsonObject } from '../../../../../lib/interfaces/JsonObject.ts';
import type { LookupReplies } from './LookupReplies.main.ts';

export class CustomizationReplies {
  // Where claude says a skill in the project's own .claude/skills comes from, and so does a copy of
  // yours in the project's .floqix folder.
  private static readonly PROJECT_SKILL = 'project';

  // What the name of such a copy starts with where claude has another skill of its name.
  private static readonly COPY = `${FloqixFolder.NAME}:`;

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
  static enabledPlugins(settings?: SettingsReply): string[] {
    return CustomizationReplies.objectsIn(settings?.sources)
      .filter(({ source }) => CustomizationReplies.PROJECT_SETTINGS.has(source))
      .flatMap((source) => Object.entries(CustomizationReplies.objectOf(CustomizationReplies.objectOf(source.settings).enabledPlugins)))
      .filter(([, enabled]) => enabled !== false)
      .map(([id]) => id);
  }

  // What Claude has, from what claude says as it initializes (start) and of the rest (replies).
  // isCopied says whether claude has a skill, by its folder's name, from a copy of yours in the
  // project (see SessionCustomizations.isCopied), which isn't the project's own.
  static customizations(start: InitializeReply, isCopied: (name: string) => boolean, { settings, mcpServers: reported, loaded }: LookupReplies = {}): TaskCustomizations {
    const skills = SlashCommandReplies.skillsOf(start.commands);
    const plugins = CustomizationReplies.projectPlugins(CustomizationReplies.enabledPlugins(settings), loaded);
    const mcpServers = CustomizationReplies.projectMcpServers(reported ?? [], plugins);
    const own = CustomizationReplies.ownSkills(start, isCopied);
    const projectSkills = skills.filter(({ name }) => own.has(name) || CustomizationReplies.isOfPlugin(name, plugins));
    return { skills, project: { skills: CustomizationReplies.byName(projectSkills), mcpServers, plugins } };
  }

  // The plugins that loaded, of those with the IDs enabled.
  private static projectPlugins(enabled: string[], loaded?: PluginsReply): ProjectPlugin[] {
    const plugins = CustomizationReplies.objectsIn(loaded?.plugins).flatMap(({ name, source }) =>
      typeof name === 'string' && typeof source === 'string' && enabled.includes(source) ? [{ name, marketplace: source.slice(source.lastIndexOf('@') + 1) }] : [],
    );
    return CustomizationReplies.byName(plugins);
  }

  // The names of the skills in the project's own .claude/skills, of those that claude says it has
  // as it initializes (start). A skill whose SKILL.md names it otherwise than its folder has its
  // folder's name among its aliases.
  private static ownSkills(start: InitializeReply, isCopied: (name: string) => boolean) {
    const inProject = CustomizationReplies.objectsIn(start.commands).filter(({ source }) => source === CustomizationReplies.PROJECT_SKILL);
    const own = inProject.filter(({ name, aliases }) => {
      const names = [name, ...(Array.isArray(aliases) ? aliases : [])].filter((each) => typeof each === 'string');
      return !names.some((each) => each.startsWith(CustomizationReplies.COPY) || isCopied(each));
    });
    return new Set(own.map(({ name }) => name));
  }

  // The MCP servers claude reports (reported) that are the project's or come with one of its
  // plugins, but for those you've disabled there, which Claude hasn't. claude names each
  // before it has connected to it.
  private static projectMcpServers(reported: ClaudeMcpServer[], plugins: ProjectPlugin[]): ProjectMcpServer[] {
    const servers = reported.flatMap((server) => {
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
  private static objectOf(value: unknown): JsonObject {
    return typeof value === 'object' && value !== null ? { ...value } : {};
  }
}
