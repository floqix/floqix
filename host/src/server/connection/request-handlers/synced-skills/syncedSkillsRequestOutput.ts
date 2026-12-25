// The skills, once they're read.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class SyncedSkillsRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['syncedSkills']['result']>;

  constructor(result: Promise<Requests['syncedSkills']['result']>) {
    super();
    this.result = result;
  }
}
