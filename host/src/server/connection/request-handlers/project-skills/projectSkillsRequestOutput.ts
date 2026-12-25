// The skills, once they're read.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class ProjectSkillsRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['projectSkills']['result']>;

  constructor(result: Promise<Requests['projectSkills']['result']>) {
    super();
    this.result = result;
  }
}
