// The project's folder, and the name of the skill's folder.
import { RequestInput } from '../requestInput.ts';

export class RemoveSyncedSkillRequestInput extends RequestInput {
  readonly folder: string;
  readonly name: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.name = given.params.text('name');
  }
}
