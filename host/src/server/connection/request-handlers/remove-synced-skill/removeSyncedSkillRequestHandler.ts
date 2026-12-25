// Deletes a skill synced to a project (see SyncedSkills.remove).
import { SyncedSkills } from '../../../../synced-skills/syncedSkills.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { RemoveSyncedSkillRequestInput } from './removeSyncedSkillRequestInput.ts';
import { RemoveSyncedSkillRequestOutput } from './removeSyncedSkillRequestOutput.ts';

export class RemoveSyncedSkillRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'removeSyncedSkill';
  }

  handle(given: RequestInput) {
    const input = new RemoveSyncedSkillRequestInput(given);
    return new RemoveSyncedSkillRequestOutput(SyncedSkills.remove(input.folder, input.name).then(() => ({})));
  }
}
