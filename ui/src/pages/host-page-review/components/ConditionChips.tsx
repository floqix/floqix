import { useId } from 'react';
import { RadioGroup } from 'radix-ui';
import type { Condition } from '../lib/demoHealth';

// What can be wrong on a demo's host, by what each chip says.
const CHIPS: { condition: Condition; words: string }[] = [
  { condition: 'disk', words: 'Disk almost full' },
  { condition: 'refused', words: 'Sign-in refused' },
  { condition: 'not-installed', words: 'No Claude Code' },
  { condition: 'no-api', words: 'No Claude API' },
  { condition: 'several', words: 'Several at once' },
  { condition: 'offline', words: 'Offline' },
  { condition: 'old', words: 'Not updated' },
  { condition: 'healthy', words: 'Nothing' },
];

// A chip as those of the command box are (see CommandBox): 24px tall, in 12px medium grey
// text, until it's the one picked, which is white with a 1px shadow. Kept whole for Tailwind
// to find.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// Picks what's wrong on the demo's host (name), under the demo, as it isn't part of the
// design: a chip for each condition, with the arrow keys moving between them. While the host
// is being put right, none is picked.
interface ConditionChipsProps {
  name: string;
  condition: Condition;
  onPick: (condition: Condition) => void;
}

export function ConditionChips({ name, condition, onPick }: ConditionChipsProps) {
  const labelId = useId();
  const picked = CHIPS.some((chip) => chip.condition === condition) ? condition : '';

  // Radix hands back the value of the chip picked, which is one of the conditions.
  function handleValueChange(next: string) {
    const chip = CHIPS.find((each) => each.condition === next);
    if (chip) onPick(chip.condition);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <p id={labelId} className="text-small text-muted-foreground">
        Try it: what's wrong on {name}
      </p>
      <RadioGroup.Root
        value={picked}
        onValueChange={handleValueChange}
        aria-labelledby={labelId}
        className="flex flex-wrap gap-0.5 self-start rounded-lg bg-secondary p-0.5"
      >
        {CHIPS.map((chip) => (
          <RadioGroup.Item key={chip.condition} value={chip.condition} className={CHIP}>
            {chip.words}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
