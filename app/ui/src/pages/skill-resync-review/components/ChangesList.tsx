import { LineCounts } from '@/components/claude-input/components/LineCounts';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { SkillDiff } from '../lib/skill-diff/skillDiff';
import { PlaceIcon } from './PlaceIcon';
import { SyncIcon } from './SyncIcon';

// The projects of the page that shows what changes, each with its state's icon and how many lines
// a resync would add to and delete from its copy, or its state where it would change nothing. A
// click picks one (picked, onPick). It's a column 15rem wide, or a list 9rem tall over the diff
// where there's no room for a column.
interface ChangesListProps {
  skill: DemoSkill;
  copies: SkillCopy[];
  picked: string;
  onPick: (project: string) => void;
}

export function ChangesList({ skill, copies, picked, onPick }: ChangesListProps) {
  return (
    <ul aria-label="Projects" className="flex max-h-36 shrink-0 flex-col gap-0.5 overflow-y-auto border-b border-border p-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] @2xl:max-h-none @2xl:w-60 @2xl:border-r @2xl:border-b-0">
      {copies.map((copy) => (
        <li key={copy.project.name}>
          <button
            type="button"
            aria-current={copy.project.name === picked}
            onClick={() => onPick(copy.project.name)}
            className={`flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 text-left outline-none ${copy.project.name === picked ? 'bg-interactive-active' : 'hover:bg-interactive-hover focus-visible:bg-interactive-hover'}`}
          >
            <SyncIcon state={copy.state} />
            <span className="flex min-w-0 flex-1 items-center gap-1.5">
              <span className="truncate text-control text-foreground">{copy.project.name}</span>
              <PlaceIcon host={copy.project.host} />
            </span>
            <CountOrState skill={skill} copy={copy} />
          </button>
        </li>
      ))}
    </ul>
  );
}

// What the end of a project's line says (see ChangesList).
interface CountOrStateProps {
  skill: DemoSkill;
  copy: SkillCopy;
}

function CountOrState({ skill, copy }: CountOrStateProps) {
  if (!copy.state.needsResync) return <span className="shrink-0 text-caption text-muted-foreground">{copy.state.label}</span>;
  const diff = new SkillDiff(skill, copy);
  return <LineCounts additions={diff.additions()} deletions={diff.deletions()} />;
}
