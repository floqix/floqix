// Lists the skills synced to a project (see SyncedSkills.list).
import { SyncedSkills } from '../../../../synced-skills/syncedSkills.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { SyncedSkillsRequestInput } from './syncedSkillsRequestInput.ts';
import { SyncedSkillsRequestOutput } from './syncedSkillsRequestOutput.ts';

export class SyncedSkillsRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'syncedSkills';
  }

  handle(given: RequestInput) {
    const input = new SyncedSkillsRequestInput(given);
    return new SyncedSkillsRequestOutput(SyncedSkills.list(input.folder).then((skills) => ({ skills })));
  }
}
