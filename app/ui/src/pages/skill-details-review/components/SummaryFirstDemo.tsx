import { useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { SidePanel } from '@/components/common/SidePanel';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillActions } from './SkillActions';
import { SkillInstructions } from './SkillInstructions';

// Option I: the side panel leads with what you'd want first: the description in the
// chat's reading size, then the frontmatter's fields and the skill's shape as small
// tags, as a model card shows its metadata; then the start of the instructions, drawn
// from their Markdown and fading out, with Show all to read the rest in place.
export function SummaryFirstDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  return (
    <DemoFrame hint="Click Show all to read the instructions in the panel; Show less folds them again.">
      <ListWithPanel
        selected={selected}
        onSelect={setSelected}
        panel={(skill, covering) => (
          <SidePanel title={skill.name} subtitle={skill.place} storageKey="review-skill-details-i" covering={covering} onClose={() => setSelected(undefined)} actions={<SkillActions />}>
            <SummaryFirst key={skill.name} skill={skill} />
          </SidePanel>
        )}
      />
    </DemoFrame>
  );
}

interface SummaryFirstProps {
  skill: Skill;
}

function SummaryFirst({ skill }: SummaryFirstProps) {
  const [all, setAll] = useState(false);
  const source = SampleSkills.source(skill);
  const hint = source.field('argument-hint');
  const tags = [
    hint ? `Takes ${hint}` : undefined,
    `${source.lineCount()} lines`,
    `${source.outline().length} sections`,
    skill.files.length ? `${skill.files.length + 1} files` : 'SKILL.md only',
  ].filter((tag) => tag !== undefined);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-reply text-foreground">{skill.description}</p>
      <ul aria-label="About it" className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li key={tag} className="rounded-md bg-secondary px-2 py-0.5 text-caption text-muted-foreground">
            {tag}
          </li>
        ))}
      </ul>
      <section className="flex flex-col gap-2">
        <h3 className="text-small font-medium text-muted-foreground">Instructions</h3>
        <div className={all ? '' : 'max-h-72 overflow-hidden [mask-image:linear-gradient(to_bottom,black_60%,transparent)]'}>
          <SkillInstructions skill={skill} />
        </div>
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`self-start ${PageButtons.QUIET_SM}`}>
          <ChevronDown size={14} aria-hidden="true" className={all ? 'rotate-180' : ''} />
          {all ? 'Show less' : `Show all ${source.lineCount()} lines`}
        </button>
      </section>
      <p className="font-mono text-caption break-all text-muted-foreground">{skill.path}</p>
    </div>
  );
}
