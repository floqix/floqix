import { useState } from 'react';
import type { DemoTask } from '../../lib/demoTask';
import type { AvailableItem } from '../../lib/interfaces/AvailableItem';
import { AddSkillPill } from './components/AddSkillPill';
import { AvailablePill } from './components/available-pill/AvailablePill';

// How many show before the rest is folded away.
const SHOWN = 8;

// Skills, MCP servers or plugins (items) of task's project, a pill to each, for a row that
// wraps to hold: a click on one opens its card (AvailablePill), or, for a skill where
// addsSkills, names it in the description at once (AddSkillPill). Past eight, a quiet button
// says how many more there are and unfolds them, unless there's only one more.
interface AvailablePillsProps {
  items: AvailableItem[];
  task: DemoTask;
  addsSkills?: boolean;
}

export function AvailablePills({ items, task, addsSkills = false }: AvailablePillsProps) {
  const [allShown, setAllShown] = useState(false);
  const folds = items.length > SHOWN + 1;
  const shown = folds && !allShown ? items.slice(0, SHOWN) : items;

  function handleToggle() {
    setAllShown(!allShown);
  }

  return (
    <>
      {shown.map((item) =>
        addsSkills && item.kind === 'skill' ? (
          <AddSkillPill key={item.name} name={item.name} onAdd={() => task.pickSkill(item.name)} />
        ) : (
          <AvailablePill key={item.name} item={item} task={task} />
        ),
      )}
      {folds && (
        <button
          type="button"
          aria-expanded={allShown}
          onClick={handleToggle}
          className="flex h-6 cursor-pointer items-center rounded-full px-2 text-small text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {allShown ? 'Show less' : `Show ${items.length - SHOWN} more`}
        </button>
      )}
    </>
  );
}
