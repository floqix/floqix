import { useId } from 'react';
import { RadioGroup } from 'radix-ui';
import type { HealthState } from '../lib/healthWords';

// What can be wrong on a demo's host, by what each chip is called.
const PROBLEMS: { state: HealthState; words: string }[] = [
  { state: 'rejected', words: 'Sign-in rejected' },
  { state: 'not-responding', words: 'Host server stuck' },
  { state: 'not-installed', words: 'No Claude Code' },
  { state: 'unreachable', words: 'No internet' },
  { state: 'unconfirmed', words: 'API key' },
  { state: 'offline', words: 'Offline' },
  { state: 'healthy', words: 'Nothing' },
];

// A chip as those of the command box are (see CommandBox): 24px tall, in 12px medium grey
// text, until it's the one picked, which is white with a 1px shadow. Kept whole for Tailwind
// to find.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// Picks what's wrong on the demo's host (name), under the demo, as it isn't part of the
// design: a chip for each problem, and one for none, with the arrow keys moving between
// them. While the host is being put right (state), none is picked.
interface ProblemChipsProps {
  name: string;
  state: HealthState;
  onPick: (state: HealthState) => void;
}

export function ProblemChips({ name, state, onPick }: ProblemChipsProps) {
  const labelId = useId();
  const picked = PROBLEMS.some((problem) => problem.state === state) ? state : '';

  // Radix hands back the value of the chip picked, which is one of the problems' states.
  function handleValueChange(next: string) {
    const problem = PROBLEMS.find((each) => each.state === next);
    if (problem) onPick(problem.state);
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
        {PROBLEMS.map((problem) => (
          <RadioGroup.Item key={problem.state} value={problem.state} className={CHIP}>
            {problem.words}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
