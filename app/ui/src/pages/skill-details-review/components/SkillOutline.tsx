import type { MouseEvent } from 'react';
import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';
import { SectionScroll } from '../lib/sectionScroll';

// The headings of a skill's instructions, as links that scroll to each section
// in the skill's view it's in (see SectionScroll).
interface SkillOutlineProps {
  skill: Skill;
}

export function SkillOutline({ skill }: SkillOutlineProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>, id: string) {
    SectionScroll.toSection(event.currentTarget, id, true);
  }

  return (
    <nav aria-label="Outline" className="flex flex-col gap-0.5">
      <p className="pb-1 text-small font-medium text-muted-foreground">On this page</p>
      {SampleSkills.source(skill)
        .outline()
        .map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={(event) => handleClick(event, section.id)}
            className="cursor-pointer truncate rounded-md px-2 py-1 text-left text-small outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover text-muted-foreground"
          >
            {section.title}
          </button>
        ))}
    </nav>
  );
}
