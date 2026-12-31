import type { McpServer, Plugin, Skill } from '../../../lib/bridge.ts';
import { CopiedIds } from '../../../lib/copiedIds.ts';
import type { ProjectCopies } from '../../../lib/project-copies/projectCopies.ts';
import { SkillWords } from './skillWords.ts';

// How the copies are of each skill, MCP server and plugin that the Skills page lists, for its row
// and its page, and resyncing them: one copy for each of your projects (see ProjectCopies), or
// undefined for what Floqix doesn't copy to your projects (see CopiedIds). Of two skills of yours
// whose folders have the same name, only one can be copied, and the copies of the other say so.
export class CustomizationCopies {
  private readonly copies: ProjectCopies;
  private readonly skills: Skill[];

  // skills is your list, in the order you added them.
  constructor(copies: ProjectCopies, skills: Skill[]) {
    this.copies = copies;
    this.skills = skills;
  }

  ofSkill(skill: Skill) {
    if (CopiedIds.isTaken(skill, this.skills)) return this.copies.uncopiable(SkillWords.folderTaken(skill));
    return this.withId(CopiedIds.ofSkill(skill));
  }

  ofMcpServer(server: McpServer) {
    return this.withId(CopiedIds.ofMcpServer(server));
  }

  ofPlugin(plugin: Plugin) {
    return this.withId(CopiedIds.ofPlugin(plugin));
  }

  // Each copies yours again to the projects with projectIds, and resolves with how the copies there
  // then are.
  resyncSkill(skill: Skill, projectIds: number[]) {
    return this.resync(projectIds, CopiedIds.ofSkill(skill));
  }

  resyncMcpServer(server: McpServer, projectIds: number[]) {
    return this.resync(projectIds, CopiedIds.ofMcpServer(server));
  }

  resyncPlugin(plugin: Plugin, projectIds: number[]) {
    return this.resync(projectIds, CopiedIds.ofPlugin(plugin));
  }

  private withId(id?: string) {
    return id === undefined ? undefined : this.copies.of(id);
  }

  private async resync(projectIds: number[], id?: string) {
    return id === undefined ? [] : this.copies.resync(id, projectIds);
  }
}
