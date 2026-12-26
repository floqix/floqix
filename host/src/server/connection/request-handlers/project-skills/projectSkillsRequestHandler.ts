// Lists the skills in a project's .claude/skills (see ProjectSkills.list).
import { ProjectSkills } from '../../../../project-skills/projectSkills.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { ProjectSkillsRequestInput } from './projectSkillsRequestInput.ts';
import { ProjectSkillsRequestOutput } from './projectSkillsRequestOutput.ts';

export class ProjectSkillsRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'projectSkills';
  }

  handle(given: RequestInput) {
    const input = new ProjectSkillsRequestInput(given);
    return new ProjectSkillsRequestOutput(ProjectSkills.list(input.folder).then((skills) => ({ skills })));
  }
}
