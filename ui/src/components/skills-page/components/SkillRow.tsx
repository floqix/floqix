import type { Skill, SyncTarget } from '@/lib/bridge';
import { SyncSummary } from './SyncSummary';

// A skill in the Skills page's list: its name, and what it's for under it. A skill whose
// folder is gone says so in place of what it's for. As the user asked, the row doesn't
// say where the skill is, such as Personal or a project's name: its details do. At its end
// is how the skill stands on the containers and hosts it can be synced to (targets; see
// SyncSummary), when there are any, as the user picked from a design review. A click
// opens its details, or closes them while they're open (selected), through onSelect.
//
// Its look: 8px in and 10px above and below, 8px corners, the name in 13px medium
// near-black and the line under it in 11px grey, the 4% fill while pointed at, focused
// or open.
interface SkillRowProps {
  skill: Skill;
  targets?: SyncTarget[];
  selected: boolean;
  onSelect: () => void;
}

export function SkillRow({ skill, targets = [], selected, onSelect }: SkillRowProps) {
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
        <p className="truncate text-control font-medium text-foreground">{skill.name}</p>
        <p className="truncate text-caption text-muted-foreground">
          {skill.missing ? "Its folder isn't there anymore." : skill.description || 'Its SKILL.md has no description.'}
        </p>
      </div>
      {targets.length > 0 && <SyncSummary skill={skill} targets={targets} />}
    </button>
  );
}
