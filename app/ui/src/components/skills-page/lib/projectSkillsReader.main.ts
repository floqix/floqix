// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the skills in each project's own .claude/skills, which Claude Code loads in
// every session in the project, for the Skills page to list beside yours. They're read
// where the project is, by the host server's code (see ProjectSkills in
// app/host/src/project-skills/): run here for a project on the local machine, as forks'
// worktrees are, and asked of the host server over the connection the app keeps to a
// project's container or SSH host (projectSkills).
import path from 'node:path';
import { ProjectSkills } from '../../../../../host/src/project-skills/projectSkills.ts';
import type { ProjectSkill } from '../../../../../host/src/interfaces/ProjectSkill.ts';
import type { Project, Skill } from '../../../lib/bridge.ts';
import { SkillFile } from '../../../lib/skill-folders/skillFile.main.ts';

// What the reader asks of a project's host: the connection the app keeps to it (see
// HostConnection), which asks its host server.
type SkillsHost = { request(method: 'projectSkills', params: { folder: string }): Promise<{ skills: ProjectSkill[] }> };

export class ProjectSkillsReader {
  // The skills of every one of projects, project by project, given the connection to the
  // host with each ID (connectionOf). A project whose host the app can't reach now, or
  // whose host server is from before it could read them, has none.
  static async read(projects: Project[], connectionOf: (hostId: number) => SkillsHost | undefined): Promise<Skill[]> {
    const read = await Promise.all(projects.map((project) => ProjectSkillsReader.readProject(project, connectionOf)));
    return read.flat();
  }

  // The skill a project's .claude/skills holds (skill), as the Skills page lists it: its
  // name and description from its SKILL.md, or its folder's name, with the project's
  // name as where it is.
  static toSkill(project: Project, skill: ProjectSkill): Skill {
    const file = SkillFile.parse(skill.text);
    const folderName = project.hostId === undefined ? path.basename(skill.folder) : path.posix.basename(skill.folder);
    return {
      path: skill.folder,
      name: file.name?.trim() || folderName,
      description: file.description?.trim() ?? '',
      instructions: file.instructions,
      files: skill.files,
      scope: 'project',
      place: project.name,
      projectId: project.id,
    };
  }

  private static async readProject(project: Project, connectionOf: (hostId: number) => SkillsHost | undefined) {
    try {
      const skills = await ProjectSkillsReader.listed(project, connectionOf);
      return skills.map((skill) => ProjectSkillsReader.toSkill(project, skill));
    } catch {
      return [];
    }
  }

  // What the host server's code lists of project's skills, where the project is.
  private static async listed(project: Project, connectionOf: (hostId: number) => SkillsHost | undefined) {
    if (project.hostId === undefined) return ProjectSkills.list(project.path);
    const connection = connectionOf(project.hostId);
    if (!connection) return [];
    const { skills } = await connection.request('projectSkills', { folder: project.path });
    return skills;
  }
}
