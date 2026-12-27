import type { Skill } from '@/lib/bridge';
import { InstructionSections } from '../lib/instructionSections';

// What a skill is made of, the same in its details (SkillDetails) and on its page
// (SkillPage), as rows of a label and what it is: how long its instructions are, its
// folder, and its files, SKILL.md and its supporting files, the other files and folders in
// its folder, a folder's name ending in a slash.
//
// Its look: the labels in 12px grey, in a column as wide as the widest, and what each is
// beside it in 12px near-black, the folder and the files in monospace, wrapping
// anywhere, rows 6px apart.
interface SkillFactsProps {
  skill: Skill;
}

export function SkillFacts({ skill }: SkillFactsProps) {
  const lines = InstructionSections.lineCount(skill.instructions);
  const sections = InstructionSections.outline(skill.instructions).length;

  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-small">
      <dt className="text-muted-foreground">Instructions</dt>
      <dd className="text-foreground">
        {lines === 1 ? '1 line' : `${lines} lines`}
        {sections > 0 && `, ${sections === 1 ? '1 section' : `${sections} sections`}`}
      </dd>
      <dt className="text-muted-foreground">Folder</dt>
      <dd className="font-mono break-all text-foreground">{skill.path}</dd>
      <dt className="text-muted-foreground">Files</dt>
      <dd className="font-mono break-all text-foreground">{['SKILL.md', ...skill.files].join(', ')}</dd>
    </dl>
  );
}
