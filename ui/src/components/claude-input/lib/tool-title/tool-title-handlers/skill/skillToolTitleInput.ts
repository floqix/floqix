// The skill's name, without the slash it may start with.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class SkillToolTitleInput extends ToolTitleInput {
  readonly skill: string | undefined;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.skill = given.text('skill')?.replace(/^\//, '');
  }
}
