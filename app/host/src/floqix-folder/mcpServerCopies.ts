// The copies of MCP servers in a project's .floqix folder (see FloqixFolder), in its .mcp.json,
// which has them as Claude Code has those of a project: each server's config by its name, under
// mcpServers.
import { rmSync, writeFileSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { CopyHash } from '../copy-hash/copyHash.ts';
import { McpConfig } from '../mcp-config/mcpConfig.ts';
import type { HashedCopy } from '../protocol/interfaces/HashedCopy.ts';
import type { JsonObject } from '../protocol/interfaces/JsonObject.ts';
import type { McpServerCopy } from '../protocol/interfaces/McpServerCopy.ts';
import { Replacement } from '../replacement/replacement.ts';
import { CopyIds } from './copyIds.ts';

export class McpServerCopies {
  private static readonly FILE = '.mcp.json';

  // Who may read the file: only the user it's written as, as an MCP server's config can hold a
  // token. On Windows, which has no such modes, it's whoever may read the project's folder.
  private static readonly MODE = 0o600;

  private readonly file: string;

  // The copies in the .floqix folder at folder.
  constructor(folder: string) {
    this.file = path.join(folder, McpServerCopies.FILE);
  }

  // The names of the servers in the file, or none while it isn't there.
  async names() {
    return Object.keys(await this.read()).sort();
  }

  // Each server in the file whose ID is in ids, as it is now.
  async found(ids: string[]): Promise<HashedCopy[]> {
    const found = Object.entries(await this.read()).map(([name, config]) => ({ id: CopyIds.ofMcpServer(name), hash: CopyHash.ofConfig(config) }));
    return found.filter(({ id }) => ids.includes(id));
  }

  // Writes servers in the file, beside those there, each in place of the one by its name.
  async write(servers: McpServerCopy[]) {
    const added = Object.fromEntries(servers.map(({ name, config }) => [name, config]));
    await this.keep({ ...(await this.read()), ...added });
  }

  // Takes the server with the ID id out of the file, if it's in it.
  async remove(id: string) {
    const servers = Object.entries(await this.read());
    const left = servers.filter(([name]) => CopyIds.ofMcpServer(name) !== id);
    if (left.length < servers.length) await this.keep(Object.fromEntries(left));
  }

  // Writes those of the servers called names that are in the file to a file at to, for claude to
  // start with, which only the user can read either, and says whether there were any.
  writeConfig(names: string[], to: string) {
    const servers = Object.entries(McpConfig.read(this.file).servers()).filter(([name]) => names.includes(name));
    if (servers.length === 0) return false;
    // A file that's there already would keep the mode it has.
    rmSync(to, { force: true });
    writeFileSync(to, JSON.stringify({ mcpServers: Object.fromEntries(servers) }), { mode: McpServerCopies.MODE });
    return true;
  }

  // Has the file hold servers, each one's config by its name, and nothing else.
  private async keep(servers: JsonObject) {
    const text = JSON.stringify({ mcpServers: servers }, null, 2);
    await Replacement.at(this.file, (to) => fs.writeFile(to, `${text}\n`, { mode: McpServerCopies.MODE }));
  }

  // The config of each server in the file, by its name, or none while the file isn't there.
  private async read() {
    return McpConfig.parse(await fs.readFile(this.file, 'utf8').catch(() => '')).servers();
  }
}
