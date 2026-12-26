// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what a plugin's folder, where Claude Code installed it, says of it, for the
// Skills page (see InstalledPlugins): its manifest, and what it gives Claude, by the
// folders and files that Claude Code loads from a plugin: skills/<name>/SKILL.md,
// commands/<name>.md, agents/<name>.md, hooks/hooks.json and .mcp.json.
import fs from 'node:fs';
import path from 'node:path';
import type { PluginContents } from '../../../../lib/bridge.ts';
import type { PluginManifest } from './interfaces/PluginManifest.main.ts';

export class PluginFolder {
  // Where in a plugin's folder each of its parts is, as Claude Code looks for them.
  private static readonly MANIFEST = path.join('.claude-plugin', 'plugin.json');
  private static readonly SKILLS = 'skills';
  private static readonly SKILL_FILE = 'SKILL.md';
  private static readonly COMMANDS = 'commands';
  private static readonly AGENTS = 'agents';
  private static readonly HOOKS = path.join('hooks', 'hooks.json');
  private static readonly MCP_SERVERS = '.mcp.json';

  // A command's or a subagent's file, whose name, without it, is the command's or the
  // subagent's.
  private static readonly MARKDOWN = '.md';

  // What the manifest in folder says, or nothing when it has none, or none that reads.
  static manifest(folder: string): PluginManifest {
    const read = PluginFolder.json(path.join(folder, PluginFolder.MANIFEST));
    // What the plugin wrote: each field is checked where it's used.
    return typeof read === 'object' && read !== null ? (read as PluginManifest) : {};
  }

  // What the plugin in folder gives Claude, each part by name, A to Z, with the MCP servers
  // Claude Code named for it (named), which it reads from wherever the plugin declares
  // them, beside those in its manifest and its .mcp.json.
  static contents(folder: string, named: string[]): PluginContents {
    const manifest = PluginFolder.manifest(folder);
    const servers = new Set([...named, ...PluginFolder.keys(manifest.mcpServers), ...PluginFolder.mcpJsonServers(folder)]);
    return {
      skills: PluginFolder.skills(folder),
      commands: PluginFolder.markdownNames(path.join(folder, PluginFolder.COMMANDS)),
      agents: PluginFolder.markdownNames(path.join(folder, PluginFolder.AGENTS)),
      mcpServers: [...servers].sort((a, b) => a.localeCompare(b)),
      hooks: manifest.hooks !== undefined || fs.existsSync(path.join(folder, PluginFolder.HOOKS)),
    };
  }

  // The names of an object's keys (value), as of the MCP servers a plugin declares, or none
  // when it isn't an object.
  static keys(value: unknown) {
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? Object.keys(value) : [];
  }

  // The skills in folder, by name: each folder in its skills folder with a SKILL.md.
  private static skills(folder: string) {
    const skills = path.join(folder, PluginFolder.SKILLS);
    return PluginFolder.entries(skills)
      .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(skills, entry.name, PluginFolder.SKILL_FILE)))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));
  }

  // The names of the Markdown files in folder, each without .md, as of its commands or its
  // subagents.
  private static markdownNames(folder: string) {
    return PluginFolder.entries(folder)
      .filter((entry) => entry.isFile() && entry.name.endsWith(PluginFolder.MARKDOWN))
      .map((entry) => entry.name.slice(0, -PluginFolder.MARKDOWN.length))
      .sort((a, b) => a.localeCompare(b));
  }

  // The MCP servers in the plugin's .mcp.json, by name, which keeps them under mcpServers,
  // or at its top.
  private static mcpJsonServers(folder: string) {
    const read = PluginFolder.json(path.join(folder, PluginFolder.MCP_SERVERS));
    const wrapped = typeof read === 'object' && read !== null && 'mcpServers' in read ? read.mcpServers : read;
    return PluginFolder.keys(wrapped);
  }

  // What's in folder, or nothing when it isn't there.
  private static entries(folder: string) {
    try {
      return fs.readdirSync(folder, { withFileTypes: true });
    } catch {
      return [];
    }
  }

  // The JSON in file, or undefined when it isn't there or doesn't read as JSON.
  private static json(file: string): unknown {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      return undefined;
    }
  }
}
