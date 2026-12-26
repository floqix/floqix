import { RadioGroup } from 'radix-ui';
import { DemoScenario, type Scenario } from '../../../lib/demoScenario';

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: 'usual', label: 'A usual day' },
  { value: 'later', label: 'Later types too' },
  { value: 'problems', label: 'Hosts with problems' },
  { value: 'local', label: 'Local machine only' },
  { value: 'many', label: 'Over 1,000' },
  { value: 'none', label: 'None yet' },
];

// Which events every demo starts from (picked), as a row of chips in a grey band, radio buttons,
// so the arrow keys move between them: 24px tall, grey until it's the one picked, which is white
// with near-black text. A pick changes all the demos.
interface ScenarioPickerProps {
  picked: Scenario;
}

export function ScenarioPicker({ picked }: ScenarioPickerProps) {
  // Radix hands back the value of the chip picked, which is one of those above.
  function handlePick(next: string) {
    const scenario = SCENARIOS.find((each) => each.value === next);
    if (scenario) DemoScenario.pick(scenario.value);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-border bg-block-header px-2.5 py-2">
      <span className="shrink-0 text-small text-muted-foreground">Events</span>
      <RadioGroup.Root value={picked} onValueChange={handlePick} orientation="horizontal" aria-label="Events" className="flex min-w-0 flex-wrap gap-0.5">
        {SCENARIOS.map(({ value, label }) => (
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
