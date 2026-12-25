import type { ReactNode } from 'react';
import type { DemoSkill } from '@/pages/project-skills-review/lib/interfaces/DemoSkill';

// A skill's row, drawn as the Skills page's SkillRow is: its name, its description under
// it, and what the option puts at its end (end). A click opens its details, or closes
// them while they're open (selected).
interface DemoSkillRowProps {
  skill: DemoSkill;
  selected: boolean;
  end?: ReactNode;
  onSelect: (skill: DemoSkill) => void;
}

export function DemoSkillRow({ skill, selected, end, onSelect }: DemoSkillRowProps) {
  function handleClick() {
    onSelect(skill);
  }

  return (
    <button
      type="button"
      aria-expanded={selected}
      onClick={handleClick}
      className={[
        'flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none focus-visible:bg-interactive-hover',
        selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-control font-medium text-foreground">{skill.name}</p>
        <p className="truncate text-caption text-muted-foreground">{skill.description}</p>
      </div>
      {end}
    </button>
  );
}
