// JSON that Claude Code keeps MCP servers in, such as a project's .mcp.json: the config of each
// server by its name, under mcpServers. Nothing promises what it holds, so what isn't as it should
// be counts as nothing.
import { readFileSync } from 'node:fs';
import type { JsonObject } from '../protocol/interfaces/JsonObject.ts';

export class McpConfig {
  private readonly config: JsonObject;

  // What config, some JSON already read, has.
  private constructor(config: unknown) {
    this.config = typeof config === 'object' && !Array.isArray(config) ? { ...config } : {};
  }

  // What the file at file has, or nothing while it isn't there. It's read without waiting, as for a
  // claude that's about to start.
  static read(file: string) {
    try {
      return McpConfig.parse(readFileSync(file, 'utf8'));
    } catch {
      return new McpConfig({});
    }
  }

  // What text has. It can start with a byte order mark, as some editors on Windows write one, and
  // Claude Code reads such a file too.
  static parse(text: string) {
    try {
      return new McpConfig(JSON.parse(text.replace(/^\uFEFF/, '')));
    } catch {
      return new McpConfig({});
    }
  }

  // The config of each server, by its name.
  servers() {
    return new McpConfig(this.config.mcpServers).config;
  }

  // What it has under name, such as one project's settings among the user's.
  under(name: string) {
    return new McpConfig(this.config[name]);
  }
}
