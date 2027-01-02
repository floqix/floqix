// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what you've added to Claude that Floqix gives it on a host, as it is now: the skills in
// your list on the Skills page, the plugins you've installed in Claude Code, and the MCP servers in
// your own Claude Code settings. A skill or a plugin has the hash of its files, by which the app knows
// whether a host has a copy of it (see HostCopies).
//
// Reading it all takes a moment, and Claude Code says which plugins you have only a while after the
// app has started (see ListedPlugins). So it also keeps what it last read, for those who can't wait
// (see SessionCopies).
import path from 'node:path';
import { AddedIds } from '../../../addedIds.ts';
import type { Plugin, Skill } from '../../../bridge.ts';
import type { ClaudeMcpServers } from '../../claude-mcp-servers/claudeMcpServers.main.ts';
import type { ClaudePlugins } from '../../claude-plugins/claudePlugins.main.ts';
import { FolderHashes } from './folderHashes.main.ts';
import type { AddedCustomizationsSnapshot } from './interfaces/AddedCustomizationsSnapshot.main.ts';
import type { AddedFolder } from './interfaces/AddedFolder.main.ts';
import type { CopiableFolder } from './interfaces/CopiableFolder.main.ts';
import type { HashedFolder } from './interfaces/HashedFolder.main.ts';
import { ListedPlugins } from './listedPlugins.main.ts';

export class AddedCustomizations {
  private readonly skills: () => Promise<Skill[]>;
  private readonly plugins: ListedPlugins;
  private readonly claudeMcpServers: ClaudeMcpServers;
  private readonly hashes = new FolderHashes();
  // What's being read, while it is, and what was last read.
  private reading?: Promise<AddedCustomizationsSnapshot>;
  private lastRead?: AddedCustomizationsSnapshot;

  // The skills that skills reads, the plugins that claudePlugins has, and the MCP servers that
  // claudeMcpServers has.
  constructor(skills: () => Promise<Skill[]>, claudePlugins: ClaudePlugins, claudeMcpServers: ClaudeMcpServers) {
    this.skills = skills;
    this.plugins = new ListedPlugins(claudePlugins);
    this.claudeMcpServers = claudeMcpServers;
  }

  // All of it, as it is now, with the plugins as Claude Code last listed them. Those who ask while it's
  // being read share what comes of it.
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
    const read = await this.read();
    // What was being read as Claude Code answered can be from before it did.
    return read.hasPlugins || !this.plugins.hasAnswered() ? read : this.read();
  }

  // What was last read, or undefined until something has been.
  last() {
    return this.lastRead;
  }

  // Asks Claude Code again which plugins you have, for what's read from then on, and resolves once it
  // has answered.
  askForPlugins() {
    return this.plugins.askAgain();
  }

  private async readNow() {
    const hasPlugins = this.plugins.hasAnswered();
    const plugins = AddedCustomizations.pluginFolders(this.plugins.last());
    const skills = AddedCustomizations.skillFolders(await this.skills());
    const folders = AddedCustomizations.lastOfEach([...skills, ...plugins]);
    const hashed = await Promise.all(folders.map((folder) => this.hashed(folder)));
    this.lastRead = {
      folders: hashed.filter((folder): folder is CopiableFolder => folder.hash !== undefined),
      mcpServers: this.claudeMcpServers.added(),
      problems: Object.fromEntries(hashed.flatMap(({ id, problem }) => (problem === undefined ? [] : [[id, problem]]))),
      hasPlugins,
    };
    return this.lastRead;
  }

  // folder with its hash, or with why it can't be copied (problem).
  private async hashed(folder: AddedFolder): Promise<HashedFolder> {
    try {
      return { ...folder, hash: await this.hashes.of(folder.path) };
    } catch (error) {
      return { ...folder, problem: error instanceof Error ? error.message : String(error) };
    }
  }

  // The folders of skills, but for one that's gone.
  private static skillFolders(skills: Skill[]): AddedFolder[] {
    return skills.flatMap((skill) => {
      const id = AddedIds.ofSkill(skill);
      return id === undefined ? [] : [{ id, name: path.basename(skill.path), path: skill.path }];
    });
  }

  // The folders of those of plugins that you've installed yourself, but for one that's disabled in
  // Claude Code.
  private static pluginFolders(plugins: Plugin[]): AddedFolder[] {
    return plugins.flatMap((plugin) => {
      const id = AddedIds.ofPlugin(plugin);
      return id === undefined || plugin.folder === undefined || !plugin.enabled ? [] : [{ id, name: plugin.id, path: plugin.folder }];
    });
  }

  // folders, but of two that have the same ID, as skills in folders of the same name have, only the
  // last, which you added later.
  private static lastOfEach(folders: AddedFolder[]) {
    return [...new Map(folders.map((folder) => [folder.id, folder])).values()];
  }
}
