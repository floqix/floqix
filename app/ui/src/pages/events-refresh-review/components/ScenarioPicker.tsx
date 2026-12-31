import { RadioGroup } from 'radix-ui';
import { DemoScenarios } from '../lib/demo-scenario/demoScenarios';

// What the event buses of the demos do, over each demo and not part of the design: a row of radio
// buttons drawn as a page's tabs are. A pick starts every demo again, so that each option is tried
// on the same events. They wrap where the demo is narrow.
export function ScenarioPicker() {
  const picked = DemoScenarios.usePicked();

  function handleValueChange(label: string) {
    DemoScenarios.pick(label);
  }

  return (
    <RadioGroup.Root
      value={picked.label}
      onValueChange={handleValueChange}
      orientation="horizontal"
      aria-label="What happens in every demo"
      className="flex w-fit flex-wrap gap-0.5 rounded-lg bg-secondary p-0.5"
    >
      {DemoScenarios.ALL.map(({ label }) => (
        <RadioGroup.Item
          key={label}
          value={label}
          className="h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
        >
          {label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
