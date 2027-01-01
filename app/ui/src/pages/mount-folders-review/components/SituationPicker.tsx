import { RadioGroup } from 'radix-ui';
import type { DemoSituation } from '../lib/demo-situation/demoSituation';
import { DemoSituations } from '../lib/demo-situation/demoSituations';

// A situation, as a chip like those of the command's systems (see CommandBox): 24px tall, 12px
// medium text, grey until it's the one picked, which is white with a 1px shadow under it. Kept whole
// for Tailwind to find.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// What every demo starts from (picked), one of DemoSituations, as chips that wrap onto a second line
// where the demo is narrow. Picking one starts every demo again from there, as they share it.
interface SituationPickerProps {
  picked: DemoSituation;
}

export function SituationPicker({ picked }: SituationPickerProps) {
  function handleValueChange(label: string) {
    DemoSituations.pick(label);
  }

  return (
    <RadioGroup.Root value={picked.label} onValueChange={handleValueChange} orientation="horizontal" aria-label="What the demos start from" className="flex w-fit flex-wrap gap-0.5 rounded-lg bg-block-header p-0.5">
      {DemoSituations.ALL.map((situation) => (
        <RadioGroup.Item key={situation.label} value={situation.label} className={CHIP}>
          {situation.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
