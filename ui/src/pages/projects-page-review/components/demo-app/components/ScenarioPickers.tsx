import { RadioGroup } from 'radix-ui';
import { DemoScenario, type ProjectCount, type WayIn } from '../../../lib/demoScenario';

// The ways in, with what each does.
const WAYS_IN: { value: WayIn; label: string; what: string }[] = [
  { value: 'row', label: 'A row over Tasks', what: 'All projects is a row of its own, as Tasks and Hosts are, right where the list of projects ends. It never scrolls or folds away.' },
  { value: 'heading', label: 'The Projects heading', what: "A click on the word Projects opens the page, and only its chevron folds the list. The Sessions heading over it goes on folding wherever you click it." },
  { value: 'first', label: 'First in the list', what: 'All projects comes first under the Projects heading, and scrolls and folds away with the list.' },
  { value: 'button', label: 'A button on the heading', what: 'A list icon beside the + opens the page. Pointing at it says All projects.' },
];

const COUNTS: { value: ProjectCount; label: string }[] = [
  { value: 'many', label: 'Eleven' },
  { value: 'one', label: 'One' },
  { value: 'none', label: 'None yet' },
];

// What every demo shares, as rows of chips in a grey band: how you get to the page (wayIn), with
// what the one picked does under them, and how many projects there are (count). A pick changes
// all the demos.
interface ScenarioPickersProps {
  wayIn: WayIn;
  count: ProjectCount;
}

export function ScenarioPickers({ wayIn, count }: ScenarioPickersProps) {
  // Radix hands back the value of the chip picked, which is one of those above.
  function handleWayInChange(next: string) {
    const picked = WAYS_IN.find((each) => each.value === next);
    if (picked) DemoScenario.pickWayIn(picked.value);
  }

  function handleCountChange(next: string) {
    const picked = COUNTS.find((each) => each.value === next);
    if (picked) DemoScenario.pickCount(picked.value);
  }

  return (
    <div className="@container flex flex-col gap-1.5 rounded-lg border border-border bg-block-header px-2.5 py-2">
      <ChipRow label="Way in" value={wayIn} onValueChange={handleWayInChange} chips={WAYS_IN} />
      <ChipRow label="Projects" value={count} onValueChange={handleCountChange} chips={COUNTS} />
      <p className="text-small text-pretty text-muted-foreground">{WAYS_IN.find((each) => each.value === wayIn)?.what}</p>
    </div>
  );
}

// A row of chips after what they're for (label), as radio buttons, so the arrow keys move
// between them: 24px tall, grey until it's the one picked (value), which is white with
// near-black text.
interface ChipRowProps {
  label: string;
  value: string;
  chips: { value: string; label: string }[];
  onValueChange: (value: string) => void;
}

function ChipRow({ label, value, chips, onValueChange }: ChipRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="w-14 shrink-0 text-small text-muted-foreground @max-md:w-full">{label}</span>
      <RadioGroup.Root value={value} onValueChange={onValueChange} orientation="horizontal" aria-label={label} className="flex min-w-0 flex-wrap gap-0.5">
        {chips.map((chip) => (
          <RadioGroup.Item
            key={chip.value}
            value={chip.value}
            className="h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
          >
            {chip.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
