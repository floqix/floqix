import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';

// What a skill is, as label and value rows: where it is, what its SKILL.md's frontmatter
// gives beyond its name and description, such as argument-hint, how long its
// instructions are, its folder and its supporting files.
interface SkillFactsProps {
  skill: Skill;
}

export function SkillFacts({ skill }: SkillFactsProps) {
  const source = SampleSkills.source(skill);
  const extra = source.fields().filter((field) => field.name !== 'name' && field.name !== 'description');
  const rows = [
    { label: 'Where', value: skill.place },
    ...extra.map((field) => ({ label: field.name, value: field.value })),
    { label: 'Instructions', value: `${source.lineCount()} lines, ${source.outline().length} sections` },
    { label: 'Folder', value: skill.path },
    { label: 'Files', value: skill.files.length ? ['SKILL.md', ...skill.files].join(', ') : 'SKILL.md' },
  ];
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-small">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="break-words text-foreground">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
