import { DemoSkills, type DemoSkill } from '../lib/demoSkills';

// A skill in a demo's list, drawn as the Skills page's SkillRow, with what marks one that
// comes with Floqix (mark): Built-in at the row's right end, in the faint grey the + menu
// says Always on in ('tag'); or its name as Claude knows it, floqix: in grey before it
// ('full-name'). A click opens its details, or closes them while they're open (selected).
interface DemoRowProps {
  skill: DemoSkill;
  mark: 'tag' | 'full-name';
  selected: boolean;
  onSelect: () => void;
}

export function DemoRow({ skill, mark, selected, onSelect }: DemoRowProps) {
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
      <div className="min-w-0 flex-1">
        <p className="truncate text-control font-medium text-foreground">
          {mark === 'full-name' && skill.builtIn && <span className="font-normal text-muted-foreground">{DemoSkills.PREFIX}</span>}
          {skill.name}
        </p>
        <p className="truncate text-caption text-muted-foreground">{skill.description}</p>
      </div>
      {mark === 'tag' && skill.builtIn && <span className="shrink-0 text-small text-passive">Built-in</span>}
    </button>
  );
}
