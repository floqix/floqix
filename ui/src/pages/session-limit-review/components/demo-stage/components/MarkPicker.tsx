import { RadioGroup } from 'radix-ui';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';

// A choice, as Add a container's tabs look (TabStyles): 28px tall, 13px medium text, grey
// and darkening as you point at it, until it's the one picked, which is white, with a 1px
// shadow under it and near-black text. Kept whole for Tailwind to find.
const CHOICE =
  'h-7 cursor-pointer rounded-md px-2.5 text-control font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// The marks, by the numbers the review gives them.
const MARKS: { value: MarkKind; label: string }[] = [
  { value: 'clock', label: '1. Clock' },
  { value: 'hourglass', label: '2. Hourglass' },
  { value: 'place', label: '3. Number' },
];

// Which mark a demo gives a session that waits its turn (value): the review's three, in a
// light grey track after their name in 12px grey. The one you pick goes to onChange, and
// the demo draws it at once.
interface MarkPickerProps {
  value: MarkKind;
  onChange: (mark: MarkKind) => void;
}

export function MarkPicker({ value, onChange }: MarkPickerProps) {
  // Radix hands back the value of the choice picked, which is one of the marks.
  function handleValueChange(next: string) {
    const picked = MARKS.find((each) => each.value === next);
    if (picked) onChange(picked.value);
  }

  return (
    <div className="flex items-center gap-2.5">
      <span className="text-small text-muted-foreground">Mark while waiting</span>
      <RadioGroup.Root value={value} onValueChange={handleValueChange} orientation="horizontal" aria-label="Mark while waiting" className="flex gap-0.5 rounded-lg bg-secondary p-0.5">
        {MARKS.map((each) => (
          <RadioGroup.Item key={each.value} value={each.value} className={CHOICE}>
            {each.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
