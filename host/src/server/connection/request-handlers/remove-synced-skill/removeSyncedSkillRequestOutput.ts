// Nothing to answer but that the skill is gone, once it is.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class RemoveSyncedSkillRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['removeSyncedSkill']['result']>;

  constructor(result: Promise<Requests['removeSyncedSkill']['result']>) {
    super();
    this.result = result;
  }
}
