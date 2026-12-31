// What the folder the mock claude works in gives it, which it reads there as claude does: the
// skills in its .claude/skills, the MCP servers in its .mcp.json, and its settings, in its
// .claude/settings.json, which say which plugins it enables, and may name the model and the
// effort level to work with. So an app started with --mock-claude shows what a task's project
// gives Claude (see ProjectField in src/components/task-editor/), as the e2e tests check. A
// file it can't read is as if it weren't there. It needs nothing of Electron's, so the tests
// can load it.
import fs from 'node:fs';
import path from 'node:path';
import { JsonFile } from '../../jsonFile.main.ts';
import { SkillFolders } from '../../skill-folders/skillFolders.main.ts';
import type { McpJson } from './interfaces/McpJson.main.ts';
import type { ProjectModelSettings } from './interfaces/ProjectModelSettings.main.ts';

export class MockProject {
  // What claude ends the description of a project's skill with, for its own menu to show.
  private static readonly DESCRIPTION_ENDING = ' (project)';

  private readonly folder: string;

  // The project in folder.
  constructor(folder: string) {
    this.folder = folder;
  }

  // Its skills, each as claude lists its slash command, named for the skill's folder.
  skills() {
    const skills = path.join(this.folder, '.claude', 'skills');
    return MockProject.namesIn(skills).flatMap((name) => {
      const folder = path.join(skills, name);
      const text = MockProject.textOf(path.join(folder, SkillFolders.SKILL_FILE));
      if (text === undefined) return [];
      const skill = SkillFolders.toSkill({ folder, text, files: [] }, name, { scope: 'project', place: '' });
      const description = `${skill.description}${MockProject.DESCRIPTION_ENDING}`;
      return [{ name, description, argumentHint: '', source: 'project', descriptionEnding: MockProject.DESCRIPTION_ENDING }];
    });
  }

  // Its settings, or undefined when it has none.
  settings() {
    return JsonFile.read(path.join(this.folder, '.claude', 'settings.json'));
  }

  // What its settings say of the model and the effort level to work with.
  modelSettings(): ProjectModelSettings {
    const settings = this.settings();
    if (typeof settings !== 'object' || settings === null) return {};
    // A settings file holds them by these names, when it says anything of them.
    const { model, effortLevel, env, lockedEffortLevel } = settings as { model?: string; effortLevel?: string; env?: { CLAUDE_CODE_EFFORT_LEVEL?: string }; lockedEffortLevel?: string };
    return { model, effortLevel, effortVariable: env?.CLAUDE_CODE_EFFORT_LEVEL, lockedEffortLevel };
  }

  // Its MCP servers, each as claude reports it before it has connected to it.
  mcpServers() {
    const file = JsonFile.read(path.join(this.folder, '.mcp.json'));
    // A .mcp.json holds its servers' configs by their names, when the project has one.
    const servers = typeof file === 'object' && file !== null ? (file as McpJson).mcpServers : undefined;
    return Object.entries(servers ?? {}).map(([name, config]) => ({ name, status: 'pending', config: { type: 'stdio', ...config }, scope: 'project' }));
  }

  private static namesIn(folder: string) {
    try {
      return fs.readdirSync(folder);
    } catch {
      return [];
    }
  }

  private static textOf(file: string) {
    try {
      return fs.readFileSync(file, 'utf8');
    } catch {
      return undefined;
    }
  }
}
