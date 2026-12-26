// The project's folder.
import { RequestInput } from '../requestInput.ts';

export class ProjectSkillsRequestInput extends RequestInput {
  readonly folder: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
  }
}
