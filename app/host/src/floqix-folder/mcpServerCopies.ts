// The copies of MCP servers in a project's .floqix folder (see FloqixFolder), in its .mcp.json,
// which has them as Claude Code has those of a project: each server's config by its name, under
// mcpServers.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { FoundCopy } from '../protocol/interfaces/FoundCopy.ts';
import type { JsonObject } from '../protocol/interfaces/JsonObject.ts';
import type { McpServerCopy } from '../protocol/interfaces/McpServerCopy.ts';
import { CopyHash } from './copyHash.ts';
import { CopyIds } from './copyIds.ts';
import { Replacement } from './replacement.ts';

export class McpServerCopies {
  private static readonly FILE = '.mcp.json';

  // Who may read the file: only the user it's written as, as an MCP server's config can hold a
  // token.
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
  async found(ids: string[]): Promise<FoundCopy[]> {
    const found = Object.entries(await this.read()).map(([name, config]) => ({ id: CopyIds.ofMcpServer(name), hash: CopyHash.ofConfig(config) }));
    return found.filter(({ id }) => ids.includes(id));
  }

  // Writes servers in the file, beside those there, each in place of the one by its name.
  async write(servers: McpServerCopy[]) {
    const added = Object.fromEntries(servers.map(({ name, config }) => [name, config]));
    const text = JSON.stringify({ mcpServers: { ...(await this.read()), ...added } }, null, 2);
    await Replacement.at(this.file, (to) => fs.writeFile(to, `${text}\n`, { mode: McpServerCopies.MODE }));
  }

  // The config of each server in the file, by its name, or none when the file isn't there, or
  // holds no such thing, as only Floqix writes it.
  private async read(): Promise<JsonObject> {
    try {
      const { mcpServers } = JSON.parse(await fs.readFile(this.file, 'utf8'));
      return typeof mcpServers === 'object' && !Array.isArray(mcpServers) ? { ...mcpServers } : {};
    } catch {
      return {};
    }
  }
}
