import { RadioGroup } from 'radix-ui';
import type { DemoScenario } from '../../../lib/demo-scenario/demoScenario';
import { DemoScenarios } from '../../../lib/demo-scenario/demoScenarios';

// What a demo starts from, over it and not part of the design: a row of radio buttons drawn as a
// page's tabs are, each of which starts the demo again (onPick). They wrap where the demo is narrow.
interface ScenarioPickerProps {
  picked: DemoScenario;
  onPick: (scenario: DemoScenario) => void;
}

export function ScenarioPicker({ picked, onPick }: ScenarioPickerProps) {
  function handleValueChange(label: string) {
    const scenario = DemoScenarios.of(label);
    if (scenario) onPick(scenario);
  }

  return (
    <RadioGroup.Root value={picked.label} onValueChange={handleValueChange} aria-label="Start the demo from" className="flex w-fit flex-wrap gap-0.5 rounded-lg bg-secondary p-0.5">
      {DemoScenarios.ALL.map((scenario) => (
        <RadioGroup.Item
          key={scenario.label}
          value={scenario.label}
          className="h-6 cursor-pointer rounded-md px-2 text-small font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
        >
          {scenario.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
