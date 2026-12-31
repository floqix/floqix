// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project on the local machine has of what you've added
// to Claude (see SessionCustomizations). Claude Code has all of it there by itself but the skills in
// your list that are neither your personal ones nor the project's own.
import fs from 'node:fs';
import path from 'node:path';
import { ProjectScope } from '../../../../../../../host/src/project-scope/projectScope.ts';
import { SkillFolders } from '../../../../../lib/skill-folders/skillFolders.main.ts';
import type { ClaudeMcpServers } from '../../claude-mcp-servers/claudeMcpServers.main.ts';
import { CustomizationIds } from '../../../../../lib/customizationIds.ts';
import { SessionCustomizations } from './sessionCustomizations.main.ts';
import type { SessionCustomizationsOptions } from './interfaces/SessionCustomizationsOptions.main.ts';

export class LocalSessionCustomizations extends SessionCustomizations {
  private readonly scope: ProjectScope;
  private readonly claudeMcpServers: ClaudeMcpServers;
  private readonly personal: string;

  // Of the project in the folder project, with the MCP servers that claudeMcpServers has, and given
  // your personal skills' folder (personal).
  constructor(options: SessionCustomizationsOptions, project: string, claudeMcpServers: ClaudeMcpServers, personal = SkillFolders.personalSkillsFolder()) {
    super(options);
    this.scope = new ProjectScope(project);
    this.claudeMcpServers = claudeMcpServers;
    this.personal = personal;
  }

  // The project's own, or your personal one.
  protected findsSkill(name: string) {
    return this.scope.hasSkill(name) || this.isPersonal(name);
  }

  // A personal skill counts by its name alone, as the one in your list can be what a link there leads
  // to, or another copy of it. One of the project's counts only when it's the one in your list, as
  // another by that name isn't yours to turn off.
  protected hasSkill(name: string) {
    const inList = this.skillFolders.filter((folder) => CustomizationIds.ofSkill(folder) === CustomizationIds.ofSkill(name));
    const isPersonal = this.isPersonal(name);
    return inList.some((folder) => isPersonal || this.scope.includesSkill(folder));
  }

  // One that the project has an MCP server of its own by the same name for isn't yours to turn off:
  // Claude Code uses the project's there anyway.
  protected hasMcpServer(name: string) {
    return this.claudeMcpServers.added().some((server) => server.name === name) && !this.scope.mcpServers().includes(name);
  }

  // Whether you have a personal skill whose folder is called name.
  private isPersonal(name: string) {
    return fs.existsSync(path.join(this.personal, name, SkillFolders.SKILL_FILE));
  }
}
