import type { ReactNode } from 'react';
import type { DemoSkill } from '@/pages/skill-sync-review/lib/interfaces/DemoSkill';

// A skill's row, drawn as the Skills page's (SkillRow), with where it's synced at its end
// (children). A click opens its details, or closes them while they're open (selected).
interface DemoSkillRowProps {
  skill: DemoSkill;
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}

export function DemoSkillRow({ skill, selected, onSelect, children }: DemoSkillRowProps) {
  function handleClick() {
    onSelect();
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
      <span className="min-w-0 flex-1">
        <span className="block truncate text-control font-medium text-foreground">{skill.name}</span>
        <span className="block truncate text-caption text-muted-foreground">{skill.description}</span>
      </span>
      {children}
    </button>
  );
}
