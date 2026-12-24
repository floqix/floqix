import { RadioGroup } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SetupCase } from '@/pages/container-setup-review/lib/interfaces/SetupState';

// A choice, as Add a container's tabs look (TabStyles): 28px tall, 13px medium text, grey
// and darkening as you point at it, until it's the one picked, which is white, with a 1px
// shadow under it and near-black text. Kept whole for Tailwind to find.
const CHOICE =
  'h-7 cursor-pointer rounded-md px-2.5 text-control font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// The cases every demo plays, in the order they show.
const CASES: { value: SetupCase; label: string }[] = [
  { value: 'other', label: 'Another computer' },
  { value: 'this', label: 'This computer' },
  { value: 'silent', label: 'Nothing answers' },
  { value: 'signed-out', label: 'Signed out later' },
];

// The bar over a demo: which case it plays (value), as four choices in a light grey track,
// each of which plays from its start once picked (onPlay), and Start over, which plays the
// one picked again.
interface CasePickerProps {
  value: SetupCase;
  onPlay: (setupCase: SetupCase) => void;
}

export function CasePicker({ value, onPlay }: CasePickerProps) {
  // Radix hands back the value of the choice picked, which is one of the cases.
  function handleValueChange(next: string) {
    const picked = CASES.find((each) => each.value === next);
    if (picked) onPlay(picked.value);
  }

  function handleStartOver() {
    onPlay(value);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <RadioGroup.Root value={value} onValueChange={handleValueChange} orientation="horizontal" aria-label="What to try" className="flex flex-wrap gap-0.5 rounded-lg bg-secondary p-0.5">
        {CASES.map((each) => (
          <RadioGroup.Item key={each.value} value={each.value} className={CHOICE}>
            {each.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
