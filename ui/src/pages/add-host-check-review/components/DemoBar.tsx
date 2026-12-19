import { RadioGroup } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { CheckOutcome } from '../lib/connectionCheck';

// A choice, as the Add a host popup's tabs look: 28px tall, 13px medium text, grey and
// darkening as you point at it, until it's the one picked, which is white, with a 1px
// shadow under it and near-black text. Kept whole for Tailwind to find.
const CHOICE =
  'h-7 cursor-pointer rounded-md px-2.5 text-control font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// What the pretend host can do when it's checked, in the order the choices show.
const OUTCOMES: { value: CheckOutcome; label: string }[] = [
  { value: 'answers', label: 'Answers' },
  { value: 'unreachable', label: "Can't be reached" },
  { value: 'refused', label: 'Refuses SSH' },
  { value: 'docker', label: 'Has Docker stopped' },
];

// The bar over a demo's window: what the pretend host does when Add host checks it
// (outcome), as four choices in a light grey track, which go to onOutcomeChange and count
// from the next check; and at the bar's end Start over (onStartOver), which opens the
// popups again as they were at the start.
interface DemoBarProps {
  outcome: CheckOutcome;
  onOutcomeChange: (outcome: CheckOutcome) => void;
  onStartOver: () => void;
}

export function DemoBar({ outcome, onOutcomeChange, onStartOver }: DemoBarProps) {
  // Radix hands back the value of the choice picked, which is one of the outcomes.
  function handleValueChange(next: string) {
    const picked = OUTCOMES.find((each) => each.value === next);
    if (picked) onOutcomeChange(picked.value);
  }

  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-small text-muted-foreground">When it's checked, the host</span>
        <RadioGroup.Root
          value={outcome}
          onValueChange={handleValueChange}
          orientation="horizontal"
          aria-label="What the host does when it's checked"
          className="flex gap-0.5 rounded-lg bg-secondary p-0.5"
        >
          {OUTCOMES.map((each) => (
            <RadioGroup.Item key={each.value} value={each.value} className={CHOICE}>
              {each.label}
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      </div>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
