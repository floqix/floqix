import type { DemoSkill } from '../interfaces/DemoSkill';
import type { SkillFile } from '../interfaces/SkillFile';
import { SampleTimes } from './sampleTimes';

// The skill that every demo opens on, with the three versions it has had, written for this
// review, and the copy of it that was changed in a project.
export class CodeReviewSkill {
  static readonly NAME = 'code-review';

  private static readonly HEAD = `---
name: code-review
description: Reviews a change for bugs, missing tests, and unclear names before it's merged.
---

Read the whole change before you comment on any of it.

## What to look for

- Wrong conditions, missing awaits, and errors that are caught and dropped.`;

  private static readonly LEAVE_ALONE = `
## What to leave alone

- Formatting, which the linter checks.
`;

  private static readonly SEVERITY: SkillFile = {
    name: 'severity.md',
    text: `# Severity

- High: loses data, leaks a secret, or breaks a release.
- Medium: fails in a case that people will reach.
- Low: makes the code harder to change.`,
  };

  static skill(): DemoSkill {
    return {
      name: CodeReviewSkill.NAME,
      description: "Reviews a change for bugs, missing tests, and unclear names before it's merged.",
      versions: [
        { number: 3, changedAt: SampleTimes.daysAgo(2), files: [CodeReviewSkill.third(), CodeReviewSkill.SEVERITY] },
        { number: 2, changedAt: SampleTimes.daysAgo(9), files: [CodeReviewSkill.second(''), CodeReviewSkill.SEVERITY] },
        { number: 1, changedAt: SampleTimes.daysAgo(21), files: [CodeReviewSkill.first()] },
      ],
    };
  }

  // The second version, as someone changed it in a project: with a line of the project's own.
  static editedCopy(): SkillFile[] {
    return [CodeReviewSkill.second("\n- Strings that aren't in the translation file."), CodeReviewSkill.SEVERITY];
  }

  private static first(): SkillFile {
    return {
      name: 'SKILL.md',
      text: `${CodeReviewSkill.HEAD}
- Names that say how instead of what.

## How to report

List every finding with its file and line.`,
    };
  }

  private static second(extra: string): SkillFile {
    return {
      name: 'SKILL.md',
      text: `${CodeReviewSkill.HEAD}
- A new branch with no test.
- Names that say how instead of what.${extra}
${CodeReviewSkill.LEAVE_ALONE}
## How to report

List every finding with its file and line.`,
    };
  }

  private static third(): SkillFile {
    return {
      name: 'SKILL.md',
      text: `${CodeReviewSkill.HEAD}
- A new branch with no test.
- Names that say how instead of what.
- Secrets and tokens.
${CodeReviewSkill.LEAVE_ALONE}
## How to report

List up to ten findings, the most severe first, each with its file and line.`,
    };
  }
}
