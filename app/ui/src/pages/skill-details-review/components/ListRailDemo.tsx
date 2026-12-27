import { useState } from 'react';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { SkillList } from './SkillList';
import { SkillReader } from './SkillReader';

// What to try.
const HINT = 'Pick another skill in the column of names. All skills, or Escape, opens the whole list again. At 500px the column folds away.';

// Option J: the list gives way rather than the details. Picking a skill folds the list
// into a narrow column of names at the left, as a mail app's list sits beside the
// message, and the skill takes the rest of the page, as option C's page does. Where
// there's no room for the column, the skill takes the whole page, with Back.
export function ListRailDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  const [clicked, setClicked] = useState(false);

  function handleSelect(name: string | undefined) {
    setClicked(true);
    setSelected(name);
  }
  const skill = selected ? SampleSkills.named(selected) : undefined;

  if (!skill) {
    return (
      <DemoFrame hint={HINT}>
        <SkillList selected={undefined} onSelect={handleSelect} />
      </DemoFrame>
    );
  }

  return (
    <DemoFrame hint={HINT}>
      <div className="flex h-full min-h-0">
        <nav aria-label="Skills" className="hidden w-48 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-border p-2 @2xl:flex">
          <p className="px-2 pt-1 pb-2 text-label font-semibold text-foreground">Skills</p>
          {SampleSkills.ALL.map((other) => (
            <button
              key={other.name}
              type="button"
              aria-current={other.name === skill.name}
              onClick={() => handleSelect(other.name)}
              className={[
                'cursor-pointer truncate rounded-md px-2 py-1.5 text-left text-control outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover',
                other.name === skill.name ? 'bg-interactive-hover font-medium text-foreground' : 'text-muted-foreground',
              ].join(' ')}
            >
              {other.name}
            </button>
          ))}
        </nav>
        <div className="min-w-0 flex-1">
          <SkillReader key={skill.name} skill={skill} backLabel="All skills" focusOnOpen={clicked} onBack={() => setSelected(undefined)} />
        </div>
      </div>
    </DemoFrame>
  );
}
