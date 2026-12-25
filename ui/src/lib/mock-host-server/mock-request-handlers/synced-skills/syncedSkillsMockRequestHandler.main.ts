// Lists the skills synced to a project there.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import type { MockSyncedSkills } from '../../mockSyncedSkills.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class SyncedSkillsMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;
  private readonly skills: MockSyncedSkills;

  constructor(host: MockHost, skills: MockSyncedSkills) {
    super();
    this.host = host;
    this.skills = skills;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'syncedSkills' && !this.host.old;
  }

  handle({ params }: MockRequestInput) {
    return new MockRequestOutput({ result: { skills: this.skills.list(params.folder ?? '') } });
  }
}
