import { RadioGroup } from 'radix-ui';
import { DemoScenario, type DemoFailure, type DemoKind } from '../../../lib/demoScenario';
import { DemoWords } from '../../../lib/demoWords';

const FAILURES: DemoFailure[] = ['sign-in', 'sign-in-fails', 'stopped', 'unreachable'];
const KINDS: { value: DemoKind; label: string }[] = [
  { value: 'container', label: 'Remote container' },
  { value: 'local', label: 'Local container' },
  { value: 'ssh', label: 'SSH host' },
];

// What went wrong in the demos (failure) and where (kind), as two rows of chips in a grey band,
// as the command box has the systems its command can be for. A pick changes every demo, so each
// option can be tried on the same thing.
interface ScenarioPickersProps {
  failure: DemoFailure;
  kind: DemoKind;
}

export function ScenarioPickers({ failure, kind }: ScenarioPickersProps) {
  // Radix hands back the value of the chip picked, which is one of those below.
  function handleFailureChange(next: string) {
    const picked = FAILURES.find((each) => each === next);
    if (picked) DemoScenario.pickFailure(picked);
  }

  function handleKindChange(next: string) {
    const picked = KINDS.find((each) => each.value === next);
    if (picked) DemoScenario.pickKind(picked.value);
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-block-header px-2.5 py-2">
      <ChipRow label="What went wrong" value={failure} onValueChange={handleFailureChange} chips={FAILURES.map((each) => ({ value: each, label: DemoWords.failure(each, kind) }))} />
      <ChipRow label="Where" value={kind} onValueChange={handleKindChange} chips={KINDS} />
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
      <span className="w-26 shrink-0 text-small text-muted-foreground">{label}</span>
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
