import { CopyStates } from '../copy-state/copyStates';
import type { DemoProject } from '../interfaces/DemoProject';
import type { DemoSkill } from '../interfaces/DemoSkill';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { CodeReviewSkill } from '../sample-skills/codeReviewSkill';
import { SampleTimes } from '../sample-skills/sampleTimes';

// A project's copy of a skill as a demo starts, in each of the ways it can be.
export class StartingCopies {
  static synced(skill: DemoSkill, project: DemoProject): SkillCopy {
    return { project, state: CopyStates.SYNCED, version: skill.versions[0].number, syncedAt: SampleTimes.daysAgo(1) };
  }

  // Copied that many days ago, from the skill as it was that many versions ago (behind).
  static older(skill: DemoSkill, project: DemoProject, behind: number, days: number): SkillCopy {
    return { project, state: CopyStates.OLDER, version: skill.versions[behind].number, syncedAt: SampleTimes.daysAgo(days) };
  }

  static edited(skill: DemoSkill, project: DemoProject): SkillCopy {
    return { project, state: CopyStates.EDITED, version: skill.versions[1].number, syncedAt: SampleTimes.daysAgo(6), files: CodeReviewSkill.editedCopy() };
  }

  static none(project: DemoProject): SkillCopy {
    return { project, state: CopyStates.NO_COPY };
  }

  static offline(skill: DemoSkill, project: DemoProject): SkillCopy {
    return { project, state: CopyStates.OFFLINE, version: skill.versions[1].number, syncedAt: SampleTimes.daysAgo(5) };
  }
}
