import type { Skill } from '@/lib/bridge';

// A skill in the demos: a Skill, and whether it comes with Floqix (builtIn), as one in the
// app's own plugin does.
export type DemoSkill = Skill & { builtIn?: boolean };

// The skills the demos list, all made up: three you've added, from your personal skills
// and a project's, and two that come with Floqix.
export class DemoSkills {
  // What the name of a skill that comes with Floqix starts with, as Claude knows it.
  static readonly PREFIX = 'floqix:';

  static readonly ALL: DemoSkill[] = [
    {
      path: 'C:\\Users\\you\\.claude\\skills\\changelog',
      name: 'changelog',
      description: 'Write the changelog entry for a release from the commits since the last one.',
      instructions:
        'Read the commits since the last tag with git log.\nGroup them under Added, Changed and Fixed, one line each, in the imperative mood.\nLeave out merges and commits that only touch tests.',
      files: ['template.md'],
      scope: 'personal',
      place: 'Personal',
    },
    {
      path: 'C:\\Users\\you\\.claude\\skills\\pdf-forms',
      name: 'pdf-forms',
      description: 'Fill in a PDF form from what you tell it, and check each field.',
      instructions:
        "List the form's fields with fill.py --list.\nAsk for anything the conversation doesn't say.\nFill them in, then read the form back and check each field.",
      files: ['fill.py'],
      scope: 'personal',
      place: 'Personal',
    },
    {
      path: 'C:\\Users\\you\\code\\pantry\\.claude\\skills\\test-plan',
      name: 'test-plan',
      description: "Draft a test plan for a feature before it's built.",
      instructions:
        'Start from what the feature should do, in a sentence.\nList the cases: the usual one, the edges, and what should fail.\nSay how to check each, by hand or in a test.',
      files: [],
      scope: 'project',
      place: 'pantry',
    },
    {
      path: 'C:\\Users\\you\\AppData\\Local\\Programs\\Floqix\\resources\\plugin\\skills\\file-links',
      name: 'file-links',
      description: 'Write each file or folder a reply names as a link the chat opens.',
      instructions:
        "Name a file in the folder you're working in by its path from that folder: [app.ts](src/app.ts).\nName a line as [app.ts:42](src/app.ts#L42).\nUse forward slashes, even on Windows.",
      files: [],
      scope: 'other',
      place: 'Comes with Floqix',
      builtIn: true,
    },
    {
      path: 'C:\\Users\\you\\AppData\\Local\\Programs\\Floqix\\resources\\plugin\\skills\\worktrees',
      name: 'worktrees',
      description: "Work in a git worktree of its own, so sessions never change each other's files.",
      instructions:
        "Make a worktree under .claude/worktrees, on a branch named after the task.\nWork only there.\nMerge it once the change is complete and the checks pass.",
      files: ['examples.md'],
      scope: 'other',
      place: 'Comes with Floqix',
      builtIn: true,
    },
  ];

  // A skill's name as a demo shows it: with the prefix (fullName) for one that comes with
  // Floqix, as Claude knows it, or as its SKILL.md gives it.
  static nameOf(skill: DemoSkill, fullName: boolean) {
    return fullName && skill.builtIn ? `${DemoSkills.PREFIX}${skill.name}` : skill.name;
  }

  // The skills in list that have query in their name, what they're for or where they are,
  // as the Skills page's search finds them, by name as shown (see nameOf).
  static shown(list: DemoSkill[], query: string, fullName: boolean) {
    const needle = query.trim().toLowerCase();
    return list
      .filter((skill) => `${DemoSkills.nameOf(skill, fullName)} ${skill.description} ${skill.place}`.toLowerCase().includes(needle))
      .sort((a, b) => DemoSkills.nameOf(a, fullName).localeCompare(DemoSkills.nameOf(b, fullName)));
  }
}
