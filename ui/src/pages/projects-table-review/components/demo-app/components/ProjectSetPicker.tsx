import { RadioGroup } from 'radix-ui';
import { DemoScenario, type ProjectSet } from '../../../lib/demoScenario';

const SETS: { value: ProjectSet; label: string }[] = [
  { value: 'hosts', label: 'On three hosts' },
  { value: 'local', label: 'Local machine only' },
  { value: 'one', label: 'One' },
  { value: 'none', label: 'None yet' },
];

// Which projects every demo has (picked), as a row of chips in a grey band, radio buttons, so the
// arrow keys move between them: 24px tall, grey until it's the one picked, which is white with
// near-black text. A pick changes all the demos.
interface ProjectSetPickerProps {
  picked: ProjectSet;
}

export function ProjectSetPicker({ picked }: ProjectSetPickerProps) {
  // Radix hands back the value of the chip picked, which is one of those above.
  function handlePick(next: string) {
    const set = SETS.find((each) => each.value === next);
    if (set) DemoScenario.pick(set.value);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-border bg-block-header px-2.5 py-2">
      <span className="shrink-0 text-small text-muted-foreground">Projects</span>
      <RadioGroup.Root value={picked} onValueChange={handlePick} orientation="horizontal" aria-label="Projects" className="flex min-w-0 flex-wrap gap-0.5">
        {SETS.map(({ value, label }) => (
          <RadioGroup.Item
            key={value}
            value={value}
            className="h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
          >
            {label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
