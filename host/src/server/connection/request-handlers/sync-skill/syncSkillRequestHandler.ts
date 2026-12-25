// Writes a skill that the app syncs to a project (see SyncedSkills.write).
import { SyncedSkills } from '../../../../synced-skills/syncedSkills.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { SyncSkillRequestInput } from './syncSkillRequestInput.ts';
import { SyncSkillRequestOutput } from './syncSkillRequestOutput.ts';

export class SyncSkillRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'syncSkill';
  }

  handle(given: RequestInput) {
    const input = new SyncSkillRequestInput(given);
    return new SyncSkillRequestOutput(SyncedSkills.write(input.folder, input.name, input.files).then(() => ({})));
  }
}
