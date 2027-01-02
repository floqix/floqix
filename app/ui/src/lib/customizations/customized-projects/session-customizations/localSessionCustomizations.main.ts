// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project on the local machine has of what you've added
// to Claude (see SessionCustomizations). Claude Code has all of it there by itself but the skills in
// your list that are neither your personal ones nor the project's own. claude loads those from where
// they are, through links (see LinkedSkills), so they're always as you have them.
//
// On Windows, a link can't lead to a skill that's on another machine or in WSL, so claude loads a copy
// of such a skill, as it does on a host (see SessionCopies).
import fs from 'node:fs';
import path from 'node:path';
import type { LinkedSkills } from '../../../../../../host/src/linked-skills/linkedSkills.ts';
import { ProjectScope } from '../../../../../../host/src/project-scope/projectScope.ts';
import { SkillFolders } from '../../../skill-folders/skillFolders.main.ts';
import type { ClaudeMcpServers } from '../../claude-mcp-servers/claudeMcpServers.main.ts';
import type { KeptCustomizations } from './interfaces/KeptCustomizations.main.ts';
import type { LocalSessionCustomizationsOptions } from './interfaces/LocalSessionCustomizationsOptions.main.ts';
import { SessionCustomizations } from './sessionCustomizations.main.ts';

export class LocalSessionCustomizations extends SessionCustomizations {
  private readonly scope: ProjectScope;
  private readonly claudeMcpServers: ClaudeMcpServers;
  private readonly links: LinkedSkills;
  private readonly personal: string;
  // The skills that Floqix gives claude, and those of them that it loads through links, as they were
  // the first time they were asked for, which for a claude is as it starts.
  private given?: string[];
  private linked?: string[];

  constructor({ project, claudeMcpServers, links, personal = SkillFolders.personalSkillsFolder(), ...options }: LocalSessionCustomizationsOptions) {
    super(options);
    this.scope = new ProjectScope(project);
    this.claudeMcpServers = claudeMcpServers;
    this.links = links;
    this.personal = personal;
  }

  // Where the links can't be made, as on a full disk, claude starts without them.
  override args() {
    const linked = this.linkedSkills();
    if (linked.length === 0) return [];
    try {
      return ['--add-dir', this.links.folderWith(linked)];
    } catch (error) {
      console.error(`Couldn't link your skills for Claude: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  toLoad() {
    return this.copies.loadSkills(this.givenSkills().filter((folder) => !this.linkedSkills().includes(folder)));
  }

  override foldersToRead() {
    return this.linkedSkills();
  }

  override kept(): KeptCustomizations {
    return { ...super.kept(), givenSkills: this.givenSkills() };
  }

  // Those that are there, unless Claude Code finds one whose folder has the same name by itself, the
  // project's own or your personal one.
  protected givenSkills() {
    this.given ??= this.skillsOn().filter((folder) => LocalSessionCustomizations.isSkill(folder) && !this.findsSkill(path.basename(folder)));
    return this.given;
  }

  protected givesSameAs({ givenSkills = [] }: KeptCustomizations) {
    return this.givenSkills().join('\n') === givenSkills.join('\n');
  }

  // A personal skill counts by its name alone, as the one in your list can be what a link there leads
  // to, or another copy of it. One of the project's counts only when it's the one in your list, as
  // another by that name isn't yours to turn off.
  protected hasSkill(name: string) {
    const isPersonal = this.isPersonal(name);
    return this.inList(name).some((folder) => isPersonal || this.scope.includesSkill(folder));
  }

  // One that the project has an MCP server of its own by the same name for isn't yours to turn off:
  // Claude Code uses the project's there anyway.
  protected hasMcpServer(name: string) {
    return this.claudeMcpServers.added().some((server) => server.name === name) && !this.scope.mcpServers().includes(name);
  }

  // Those of the skills that claude is given which a link can lead to.
  private linkedSkills() {
    this.linked ??= this.givenSkills().filter((folder) => this.links.canLink(folder));
    return this.linked;
  }

  // Whether Claude Code finds a skill whose folder is called name there by itself, yours or not.
  private findsSkill(name: string) {
    return this.scope.hasSkill(name) || this.isPersonal(name);
  }

  // Whether you have a personal skill whose folder is called name.
  private isPersonal(name: string) {
    return LocalSessionCustomizations.isSkill(path.join(this.personal, name));
  }

  // Whether folder has a skill in it now.
  private static isSkill(folder: string) {
    return fs.existsSync(path.join(folder, SkillFolders.SKILL_FILE));
  }
}
