import { RadioGroup } from 'radix-ui';
import type { TimelineRange } from '../TimelineDemo';

const RANGES: { value: TimelineRange; label: string }[] = [
  { value: '15min', label: '15 min' },
  { value: '1h', label: '1 h' },
  { value: 'all', label: 'All' },
];

// How far back the timeline goes (range), as three chips, radio buttons, so the arrow keys move
// between them: 24px tall, grey until it's the one picked, which has a grey fill.
interface RangePickerProps {
  range: TimelineRange;
  onChange: (range: TimelineRange) => void;
}

export function RangePicker({ range, onChange }: RangePickerProps) {
  // Radix hands back the value of the chip picked, which is one of those above.
  function handlePick(next: string) {
    const picked = RANGES.find((each) => each.value === next);
    if (picked) onChange(picked.value);
  }

  return (
    <RadioGroup.Root value={range} onValueChange={handlePick} orientation="horizontal" aria-label="How far back" className="flex gap-0.5">
      {RANGES.map(({ value, label }) => (
        <RadioGroup.Item
          key={value}
          value={value}
          className="h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
        >
          {label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
