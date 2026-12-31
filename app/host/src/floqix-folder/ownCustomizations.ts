// What a claude that starts in a project has there without the copies in the project's .floqix folder
// (see FloqixFolder.argsToLoad): the project's own skills and MCP servers (see ProjectScope), and
// those that the user it runs as has set up in Claude Code on this machine.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { McpConfig } from '../mcp-config/mcpConfig.ts';
import { ProjectScope } from '../project-scope/projectScope.ts';

export class OwnCustomizations {
  private readonly scope: ProjectScope;
  // The folder that the user's personal skills are in.
  private readonly personalSkills: string;
  // The file that Claude Code keeps the user's MCP servers in.
  private readonly userSettings: string;

  // What a claude has that works in the folder project, and runs in the environment env.
  constructor(project: string, env: NodeJS.ProcessEnv) {
    const configFolder = env.CLAUDE_CONFIG_DIR?.trim();
    this.scope = new ProjectScope(project);
    this.personalSkills = path.join(configFolder || path.join(os.homedir(), '.claude'), 'skills');
    this.userSettings = path.join(configFolder || os.homedir(), '.claude.json');
  }

  // Whether it has a skill whose folder is called name.
  hasSkill(name: string) {
    return this.scope.hasSkill(name) || fs.existsSync(path.join(this.personalSkills, name, 'SKILL.md'));
  }

  // The names of its MCP servers: the project's, and those that the user has added in Claude Code, for
  // every project or for this one alone. Its settings name a project by its folder, with a slash
  // between the parts of the path on Windows too.
  mcpServers() {
    const forEvery = McpConfig.read(this.userSettings);
    const forThis = forEvery.under('projects').under(this.scope.root().replaceAll(path.sep, '/'));
    return [...this.scope.mcpServers(), ...Object.keys(forEvery.servers()), ...Object.keys(forThis.servers())];
  }
}
