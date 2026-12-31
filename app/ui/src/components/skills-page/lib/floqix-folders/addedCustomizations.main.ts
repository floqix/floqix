// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what you've added to Claude that Floqix copies to your projects (see Customization):
// the skills in your list on the Skills page, the plugins you've installed in Claude Code, and the
// MCP servers in your own Claude Code settings.
//
// Reading it all takes a moment, and Claude Code says which plugins you have only a while after the
// app has started (see ListedPlugins). So it also keeps what it last read, for those who can't wait
// (see SessionCopies).
import type { Skill } from '../../../../lib/bridge.ts';
import type { ClaudeMcpServers } from '../claude-mcp-servers/claudeMcpServers.main.ts';
import type { Customization } from './customization/customization.main.ts';
import { McpServerCustomization } from './customization/mcpServerCustomization.main.ts';
import { PluginCustomization } from './customization/pluginCustomization.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import type { ListedPlugins } from './listedPlugins.main.ts';

export class AddedCustomizations {
  private readonly skills: () => Promise<Skill[]>;
  private readonly plugins: ListedPlugins;
  private readonly claudeMcpServers: ClaudeMcpServers;
  // What's being read, while it is, and what was last read, with whether your plugins are in it.
  private reading?: Promise<Customization[]>;
  private lastRead?: Customization[];
  private includesPlugins = false;

  // The skills that skills reads, the plugins that plugins has, and the MCP servers that
  // claudeMcpServers has.
  constructor(skills: () => Promise<Skill[]>, plugins: ListedPlugins, claudeMcpServers: ClaudeMcpServers) {
    this.skills = skills;
    this.plugins = plugins;
    this.claudeMcpServers = claudeMcpServers;
  }

  // Each of them, as it is now. Those who ask while they're being read share what comes of it, so
  // that each skill and plugin is read once for the copies in every project to be compared with it,
  // when they're all checked together.
  read() {
    this.reading ??= this.readNow().finally(() => {
      this.reading = undefined;
    });
    return this.reading;
  }

  // The same, once Claude Code has said which plugins you have, if it hasn't yet since the app
  // started, or without them, where it can't say.
  async readWithPlugins() {
    await this.plugins.answeredOnce();
    return this.read();
  }

  // What was last read, or none until something has been.
  last() {
    return this.lastRead ?? [];
  }

  // Whether any of it has been read since the app started.
  hasRead() {
    return this.lastRead !== undefined;
  }

  // Whether what was last read has your plugins too, as it doesn't until Claude Code has said which
  // you have.
  hasPlugins() {
    return this.includesPlugins;
  }

  // Of two that have the same ID, as skills in folders of the same name have, only the last, which
  // you added later, is copied.
  private async readNow() {
    const skills = (await this.skills()).filter((skill) => !skill.missing).map((skill) => new SkillCustomization(skill.path));
    const mcpServers = this.claudeMcpServers.added().map((server) => new McpServerCustomization(server));
    const all: Customization[] = [...skills, ...PluginCustomization.installedByYou(this.plugins.last()), ...mcpServers];
    this.includesPlugins = this.plugins.hasAnswered();
    this.lastRead = [...new Map(all.map((each) => [each.id, each])).values()];
    return this.lastRead;
  }
}
