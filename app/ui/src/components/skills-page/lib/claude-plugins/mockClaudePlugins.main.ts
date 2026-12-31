// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the mock of ClaudePlugins, with the plugins that the mock claude has (see
// --mock-claude in SkillsPage.main.ts), so the Skills page's Plugins tab can be tried and
// checked at no cost, as each chat works with a mock claude. It answers as claude plugin
// list --json does, with plugins of each kind: three from marketplaces, one of them
// disabled, and one that claude couldn't load part of; one that a project's own settings
// install, which the tab leaves out; one your organization installs and keeps as it is;
// and two built into Claude Code, one of them disabled.
//
// Its plugins can be enabled, disabled and uninstalled as Claude Code's can, in the mock
// alone, for the app's run, touching no settings. The app makes one for its run.
//
// Only one of them has a folder, changelog, and only once a test has made that folder in the
// home folder, where Claude Code would install the plugin: the app then copies it to each
// project, as it does yours (see FloqixFolders). Claude Code installs each version of a plugin
// in a folder of its own, so a test updates the plugin by making the folder of a later one.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { PluginContents } from '../../../../lib/bridge.ts';
import type { ClaudeCommandOutcome } from '../../../../lib/claude-command/ClaudeCommandOutcome.main.ts';
import { ClaudePlugins } from './claudePlugins.main.ts';
import type { ClaudePluginEntry } from './interfaces/ClaudePluginEntry.main.ts';

export class MockClaudePlugins extends ClaudePlugins {
  // The mock's plugins, as claude lists each, with what each gives Claude, which claude
  // would read from its folder, and the folder its versions are installed in (versions), for
  // one that a test can install.
  private static readonly PLUGINS: (ClaudePluginEntry & { id: string; enabled: boolean; versions?: string; contents: PluginContents })[] = [
    {
      id: 'code-review@claude-plugins-official',
      version: '1.0.1',
      scope: 'user',
      enabled: true,
      displayName: 'code-review',
      summary: 'Automated code review for pull requests using multiple specialized agents',
      contents: { skills: [], commands: ['code-review'], agents: [], mcpServers: [], hooks: false },
    },
    {
      id: 'github@claude-plugins-official',
      version: 'c9308d8f85c0',
      scope: 'user',
      enabled: false,
      displayName: 'github',
      summary: 'Official GitHub MCP server for repository management',
      contents: { skills: [], commands: [], agents: [], mcpServers: ['github'], hooks: false },
    },
    {
      id: 'changelog@acme-tools',
      version: '0.4.0',
      scope: 'user',
      enabled: true,
      errors: ['Hook load failed: JSON Parse error: Unexpected EOF'],
      versions: path.join(os.homedir(), '.claude', 'plugins', 'cache', 'acme-tools', 'changelog'),
      displayName: 'changelog',
      summary: 'Keeps the changelog up to date with each commit',
      contents: { skills: ['changelog'], commands: [], agents: [], mcpServers: [], hooks: true },
    },
    {
      id: 'deploy@acme-tools',
      version: '1.2.0',
      scope: 'project',
      projectPath: path.join(os.homedir(), 'garden'),
      enabled: false,
      displayName: 'deploy',
      summary: 'Deploys the site from a chat',
      contents: { skills: ['deploy'], commands: [], agents: [], mcpServers: [], hooks: false },
    },
    {
      id: 'release-notes@acme-tools',
      version: '2.3.0',
      scope: 'managed',
      enabled: true,
      displayName: 'release-notes',
      summary: 'Drafts release notes from merged pull requests',
      contents: { skills: ['release-notes'], commands: ['draft-notes'], agents: ['changelog-writer'], mcpServers: [], hooks: true },
    },
    {
      id: 'cc-plugin-verbs@builtin',
      version: 'unknown',
      scope: 'user',
      enabled: true,
      displayName: 'Spinner verbs',
      summary: 'The words beside the spinner',
      contents: { skills: [], commands: [], agents: [], mcpServers: [], hooks: false },
    },
    {
      id: 'cc-plugin-you-should-know@builtin',
      version: 'unknown',
      scope: 'user',
      enabled: false,
      displayName: 'You should know',
      summary: 'Notes on what you might miss',
      contents: { skills: [], commands: [], agents: [], mcpServers: [], hooks: false },
    },
  ];

  // Whether each of the mock's plugins is enabled, by its ID, as changed, and the IDs of
  // those uninstalled.
  private readonly enabled = new Map(MockClaudePlugins.PLUGINS.map((plugin) => [plugin.id, plugin.enabled]));
  private readonly uninstalled = new Set<string>();

  // What the mock prints when asked for its plugins, as claude prints it: all but those
  // uninstalled, each enabled or not as changed, and only an enabled one with why it
  // couldn't be loaded, as claude doesn't try to load the others, and with the version that's
  // installed, where a test has installed one.
  protected async list(): Promise<ClaudeCommandOutcome> {
    const listed = MockClaudePlugins.PLUGINS.filter((plugin) => !this.uninstalled.has(plugin.id)).map(({ contents: _contents, errors, versions, ...entry }) => {
      const enabled = this.enabled.get(entry.id) === true;
      return { ...entry, enabled, ...(enabled && { errors }), ...(versions && MockClaudePlugins.installedIn(versions)) };
    });
    return MockClaudePlugins.ended(JSON.stringify(listed));
  }

  // Enables or disables the plugin with the ID id, as claude does, which says why not when
  // it already is.
  protected async enable(id: string, _scope: string, enabled: boolean): Promise<ClaudeCommandOutcome> {
    if (this.enabled.get(id) === enabled) return MockClaudePlugins.ended('', `✘ Failed to ${enabled ? 'enable' : 'disable'} plugin "${id}": Plugin "${id}" is already ${enabled ? 'enabled' : 'disabled'}`);
    this.enabled.set(id, enabled);
    return MockClaudePlugins.ended('');
  }

  // Uninstalls the plugin with the ID id from the mock.
  protected async remove(id: string): Promise<ClaudeCommandOutcome> {
    this.uninstalled.add(id);
    return MockClaudePlugins.ended('');
  }

  // What the mock's plugin with the ID id gives Claude.
  protected contents(id: string): PluginContents {
    const plugin = MockClaudePlugins.PLUGINS.find((each) => each.id === id);
    return plugin ? plugin.contents : { skills: [], commands: [], agents: [], mcpServers: [], hooks: false };
  }

  // The latest of the versions of a plugin whose folders are in versions, with its folder, or
  // nothing when none is there.
  private static installedIn(versions: string) {
    const version = fs.existsSync(versions) ? fs.readdirSync(versions).sort().at(-1) : undefined;
    return version && { version, installPath: path.join(versions, version) };
  }

  // How claude ends: having done it, printing stdout, or, when it says why it couldn't
  // (said), with code 1.
  private static ended(stdout: string, said = ''): ClaudeCommandOutcome {
    return { stdout, said: said || stdout, code: said ? 1 : 0 };
  }
}
