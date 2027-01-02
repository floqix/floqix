import { RadioGroup } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';

// The windows a demo can play in.
const WINDOWS = [
  { value: 'wide', label: 'As wide as the page' },
  { value: 'narrow', label: 'The narrowest' },
];

// The bar over a demo, a grey band: how wide its window is, as chips, which are radio buttons, so
// the arrow keys move between them, and a button that has the demo fill the page, or puts it back.
// A chip is 24px tall, and grey until it's the one picked, which is white with near-black text.
interface StageBarProps {
  narrow: boolean;
  filling: boolean;
  onNarrowChange: (narrow: boolean) => void;
  onFillingChange: (filling: boolean) => void;
}

export function StageBar({ narrow, filling, onNarrowChange, onFillingChange }: StageBarProps) {
  function handleWindowPick(value: string) {
    onNarrowChange(value === 'narrow');
  }

  function handleFillClick() {
    onFillingChange(!filling);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 rounded-lg border border-border bg-block-header px-2.5 py-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="shrink-0 text-small text-muted-foreground">Window</span>
        <RadioGroup.Root
          value={narrow ? 'narrow' : 'wide'}
          onValueChange={handleWindowPick}
          orientation="horizontal"
          aria-label="Window"
          className="flex min-w-0 flex-wrap gap-0.5"
        >
          {WINDOWS.map(({ value, label }) => (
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
      <button type="button" onClick={handleFillClick} className={PageButtons.SECONDARY_SM}>
        {filling ? 'Back to the review' : 'Fill the page'}
      </button>
    </div>
  );
}
