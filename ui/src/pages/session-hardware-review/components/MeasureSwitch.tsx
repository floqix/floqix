import { RadioGroup } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';

// What a graph can show, one at a time, as CPU and memory have scales of their own.
const MEASURES: { value: keyof Load; words: string }[] = [
  { value: 'cpu', words: 'CPU' },
  { value: 'memory', words: 'Memory' },
];

// A choice, drawn as a tab is (see TabStyles), but as a radio button, whose state Radix
// calls checked. Kept whole for Tailwind to find.
const CHOICE =
  'h-6 cursor-pointer rounded-md px-2.5 text-small font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// Which of the two a graph shows, CPU or memory (measure), side by side in the app's grey
// track, the one picked going to onMeasureChange. The arrow keys move between them, as in
// any group of radio buttons.
//
// Its look: as the app's tabs, a size smaller, 24px tall with 12px medium words.
interface MeasureSwitchProps {
  measure: keyof Load;
  onMeasureChange: (measure: keyof Load) => void;
}

export function MeasureSwitch({ measure, onMeasureChange }: MeasureSwitchProps) {
  function handleValueChange(value: string) {
    onMeasureChange(value === 'memory' ? 'memory' : 'cpu');
  }

  return (
    <RadioGroup.Root value={measure} onValueChange={handleValueChange} aria-label="What the graph shows" orientation="horizontal" className={`${TabStyles.LIST} shrink-0 grid-flow-col`}>
      {MEASURES.map((each) => (
        <RadioGroup.Item key={each.value} value={each.value} className={CHOICE}>
          {each.words}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
