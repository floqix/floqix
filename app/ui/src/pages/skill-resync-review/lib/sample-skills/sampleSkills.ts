import type { DemoSkill } from '../interfaces/DemoSkill';
import type { SkillFile } from '../interfaces/SkillFile';
import { CodeReviewSkill } from './codeReviewSkill';
import { SampleTimes } from './sampleTimes';

// The skills on the demos' Skills page, by name, all written for this review.
export class SampleSkills {
  // The one that every demo opens on.
  static readonly FIRST = CodeReviewSkill.NAME;

  // What an edit adds to a skill's SKILL.md, a line for each edit in turn.
  private static readonly EDITS = [
    'Say what you checked, even when you found nothing.',
    'Ask before you change anything outside the task.',
    'Link each claim to the line it comes from.',
    'Stop and say so when something is missing.',
  ];

  static all(): DemoSkill[] {
    return [
      SampleSkills.plain('accessibility-check', 'Checks a page against WCAG 2.2 and lists what to fix, the worst first.', ['What to check', 'How to report']),
      CodeReviewSkill.skill(),
      SampleSkills.plain('db-migrations', 'Writes a migration that can be rolled back, and tries it on a copy of the schema.', ['Before you write one', 'Trying it']),
      SampleSkills.plain('incident-report', 'Turns a timeline of what happened into a report people can act on.', ['What to ask for', 'The report']),
      SampleSkills.plain('release-notes', 'Writes the release notes from the pull requests that were merged.', ['Which changes to list', 'How to word them']),
      SampleSkills.plain('write-docs', 'Writes and updates the docs for a change, in the style of those there.', ['Finding the page', 'Style']),
    ];
  }

  // skill once you've edited its SKILL.md: with a new version, changed just now.
  static edited(skill: DemoSkill): DemoSkill {
    const [now] = skill.versions;
    const line = SampleSkills.EDITS[now.number % SampleSkills.EDITS.length];
    const files = now.files.map((file) => (file.name === 'SKILL.md' ? { ...file, text: `${file.text}\n${line}` } : file));
    return { ...skill, versions: [{ number: now.number + 1, changedAt: Date.now(), files }, ...skill.versions] };
  }

  // What skill's SKILL.md says after its frontmatter, as it is now.
  static instructions(skill: DemoSkill) {
    const source = skill.versions[0].files.find((file) => file.name === 'SKILL.md')?.text ?? '';
    return source.replace(/^---\n[\s\S]*?\n---\n/, '');
  }

  // skill's files as they were in the version given.
  static filesOf(skill: DemoSkill, version: number) {
    return skill.versions.find((each) => each.number === version)?.files ?? [];
  }

  // A skill with two versions and the sections given, the second of which changed since.
  private static plain(name: string, description: string, sections: string[]): DemoSkill {
    const [first, second] = sections;
    const head = `---\nname: ${name}\ndescription: ${description}\n---\n\n## ${first}\n\n- Start from what's already there.\n\n## ${second}`;
    const file = (line: string): SkillFile[] => [{ name: 'SKILL.md', text: `${head}\n\n- ${line}` }];
    return {
      name,
      description,
      versions: [
        { number: 2, changedAt: SampleTimes.daysAgo(4), files: file('Keep it to one page, with the most important first.') },
        { number: 1, changedAt: SampleTimes.daysAgo(16), files: file('Keep it to one page.') },
      ],
    };
  }
}
