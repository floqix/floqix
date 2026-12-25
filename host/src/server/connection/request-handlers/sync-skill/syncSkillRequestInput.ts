// The project's folder, and the skill: its folder's name and its files.
import type { SkillFile } from '../../../../interfaces/SkillFile.ts';
import { RequestInput } from '../requestInput.ts';

export class SyncSkillRequestInput extends RequestInput {
  readonly folder: string;
  readonly name: string;
  readonly files: SkillFile[];

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.name = given.params.text('name');
    this.files = given.params.each('files').map((file) => ({ path: file.text('path'), data: file.text('data'), executable: file.flag('executable') }));
  }
}
