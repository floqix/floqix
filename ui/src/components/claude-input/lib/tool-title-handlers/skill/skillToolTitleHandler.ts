// Titles a skill Claude loads.
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { SkillToolTitleInput } from './skillToolTitleInput.ts';

export class SkillToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.tool === 'Skill';
  }

  handle(given: ToolTitleInput) {
    const input = new SkillToolTitleInput(given);
    return new ToolCallTitle(input.skill ?? 'Skill', 'skill');
  }
}
