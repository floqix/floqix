import type { DialogStep } from './dialogStep';
import { ProjectStep } from './projectStep';
import { SkillsStep } from './skillsStep';
import { WhereStep } from './whereStep';

// Every DialogStep, each made once, so that a step is told by which it is.
export class DialogSteps {
  static readonly WHERE: DialogStep = new WhereStep();
  static readonly PROJECT: DialogStep = new ProjectStep();
  static readonly SKILLS: DialogStep = new SkillsStep();
}
