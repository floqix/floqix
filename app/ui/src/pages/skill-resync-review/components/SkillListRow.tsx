import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import type { SyncSummary } from '../lib/syncSummary';
import { SkillSyncLabel } from './SkillSyncLabel';

// A skill's row in the Skills page's list, as SkillRow draws it, with how its copies are at the
// end (summary; see SkillSyncLabel). A click opens the skill (onSelect); its row is filled while
// it's open beside the list (selected).
interface SkillListRowProps {
  skill: DemoSkill;
  summary: SyncSummary;
  selected?: boolean;
  onSelect: () => void;
}

export function SkillListRow({ skill, summary, selected = false, onSelect }: SkillListRowProps) {
  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      data-skill={skill.name}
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
      <SkillSyncLabel summary={summary} />
    </button>
  );
}
