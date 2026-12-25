import type { ReactNode } from 'react';
import type { DemoSkill } from '@/pages/project-skills-review/lib/interfaces/DemoSkill';
import { DemoSkills } from '@/pages/project-skills-review/lib/demoSkills';
import { DemoSkillRow } from './DemoSkillRow';

// A group of skill rows, under what the option puts over them (heading), each with what
// the option puts at its end (end), shown while open. selected is the skill whose
// details are open.
interface SkillGroupProps {
  label: string;
  heading?: ReactNode;
  skills: DemoSkill[];
  open?: boolean;
  selected: DemoSkill | undefined;
  end?: (skill: DemoSkill) => ReactNode;
  onSelect: (skill: DemoSkill) => void;
}

export function SkillGroup({ label, heading, skills, open = true, selected, end, onSelect }: SkillGroupProps) {
  return (
    <section aria-label={label} className="flex flex-col gap-0.5">
      {heading}
      {open &&
        skills.map((skill) => (
          <DemoSkillRow
            key={DemoSkills.keyOf(skill)}
            skill={skill}
            selected={selected !== undefined && DemoSkills.keyOf(selected) === DemoSkills.keyOf(skill)}
            end={end?.(skill)}
            onSelect={onSelect}
          />
        ))}
    </section>
  );
}
