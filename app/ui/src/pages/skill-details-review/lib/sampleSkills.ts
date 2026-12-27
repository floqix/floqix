import type { Skill } from '@/lib/bridge';
import { SkillSource } from './skillSource';
import uiUxDesign from './samples/uiUxDesign.md?raw';
import terminology from './samples/terminology.md?raw';

// The skills every demo lists, the same in each so that only the design differs: two
// with real SKILL.mds, this repository's ui_ux_design, which they open on, and
// terminology; and two short ones. Each is the app's Skill, as the Skills page has it,
// with its SKILL.md whole (source) for the frontmatter the page doesn't read yet.
export class SampleSkills {
  static readonly FIRST = 'ui_ux_design';

  private static readonly SOURCES: Record<string, string> = {
    ui_ux_design: uiUxDesign,
    terminology,
    'release-notes':
      '---\nname: release-notes\ndescription: Write the notes for a release from the pull requests merged since the last tag.\n---\n\n# Release notes\n\nList the pull requests merged since the newest tag with `gh pr list --state merged`.\n\n## Grouping\n\n- **Added**, for features\n- **Fixed**, for bugs\n- **Changed**, for the rest\n\n## Wording\n\nOne line each, in the past tense, without the PR number.\n',
    'db-migrations':
      '---\nname: db-migrations\ndescription: Write a database migration and its rollback, and check both on a copy of the data.\n---\n\n# Migrations\n\nEach migration has an `up` and a `down`. Run both on a copy before you commit.\n',
  };

  static readonly ALL: Skill[] = [
    SampleSkills.skill('db-migrations', 'Personal', []),
    SampleSkills.skill('release-notes', 'Personal', ['template.md']),
    SampleSkills.skill('terminology', 'Personal', ['sources.md']),
    SampleSkills.skill('ui_ux_design', 'Personal', ['examples/', 'checklist.md']),
  ];

  static source(skill: Skill) {
    return new SkillSource(SampleSkills.SOURCES[skill.name] ?? '');
  }

  static named(name: string) {
    return SampleSkills.ALL.find((skill) => skill.name === name);
  }

  private static skill(name: string, place: string, files: string[]): Skill {
    const source = new SkillSource(SampleSkills.SOURCES[name] ?? '');
    return {
      path: `/home/you/.claude/skills/${name}`,
      name,
      description: source.field('description') ?? '',
      instructions: source.instructions(),
      files,
      scope: 'personal',
      place,
    };
  }
}
