// Nothing to answer but that the skill is there, once it is.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class SyncSkillRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['syncSkill']['result']>;

  constructor(result: Promise<Requests['syncSkill']['result']>) {
    super();
    this.result = result;
  }
}
