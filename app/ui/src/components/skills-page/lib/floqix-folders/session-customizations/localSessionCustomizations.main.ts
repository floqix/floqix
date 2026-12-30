// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project on the local machine has of what you've added
// to Claude (see SessionCustomizations). Claude Code has all of it there by itself but the skills in
// your list that are neither your personal ones nor the project's own.
import fs from 'node:fs';
import path from 'node:path';
import { JsonFile } from '../../../../../lib/jsonFile.main.ts';
import { SkillFolders } from '../../../../../lib/skill-folders/skillFolders.main.ts';
import type { ClaudeMcp } from '../../claude-mcp/claudeMcp.main.ts';
import { CustomizationIds } from '../../customizationIds.ts';
import { SessionCustomizations } from './sessionCustomizations.main.ts';
import type { SessionCustomizationsOptions } from './SessionCustomizationsOptions.main.ts';

export class LocalSessionCustomizations extends SessionCustomizations {
  private readonly project: string;
  private readonly claudeMcp: ClaudeMcp;
  private readonly personal: string;

  // Of the project in the folder project, with the MCP servers that claudeMcp has, and given your
  // personal skills' folder (personal).
  constructor(options: SessionCustomizationsOptions, project: string, claudeMcp: ClaudeMcp, personal = SkillFolders.personalSkillsFolder()) {
    super(options);
    this.project = project;
    this.claudeMcp = claudeMcp;
    this.personal = personal;
  }

  // One that the project has a skill of its own by the same name for isn't: claude has the project's.
  override isCopied(name: string) {
    return super.isCopied(name) && !fs.existsSync(path.join(this.project, '.claude', 'skills', name, SkillFolders.SKILL_FILE));
  }

  protected hasSkill(name: string) {
    const id = CustomizationIds.ofSkill(name);
    return this.skillFolders.some((folder) => CustomizationIds.ofSkill(folder) === id && SkillFolders.isFoundByClaude(folder, this.project, this.personal));
  }

  // One that the project has an MCP server of its own by the same name for isn't yours to turn off:
  // Claude Code uses the project's there anyway.
  protected hasMcpServer(name: string) {
    return this.claudeMcp.added().some((server) => server.name === name) && !this.hasProjectOwn(name);
  }

  private hasProjectOwn(name: string) {
    const read = JsonFile.read(path.join(this.project, '.mcp.json'));
    const servers = typeof read === 'object' && read !== null && 'mcpServers' in read ? read.mcpServers : undefined;
    return typeof servers === 'object' && servers !== null && Object.hasOwn(servers, name);
  }
}
