import { RadioGroup } from 'radix-ui';
import type { PanelStart, StagePick } from '@/pages/side-panel-diff-review/lib/interfaces/StagePick';
import { StagePicks } from '@/pages/side-panel-diff-review/lib/stagePicks';

const STARTS: { value: PanelStart; label: string }[] = [
  { value: 'closed', label: 'Closed' },
  { value: 'artifacts', label: 'Artifacts' },
  { value: 'preview', label: 'A preview' },
  { value: 'performance', label: 'Performance' },
];

// What every demo starts from (picked): what's in the side panel as Claude asks, and how wide the
// window is, each a row of chips in a grey band. A pick changes all the demos. Another start has
// each begin again, and another width doesn't.
interface StagePickerProps {
  picked: StagePick;
}

export function StagePicker({ picked }: StagePickerProps) {
  const sizes = StagePicks.WINDOWS.map(({ width }) => ({ value: String(width), label: `${width.toLocaleString('en-US')}px` }));

  // Radix hands back the value of the chip picked, which is one of each row's own.
  function handleStartPick(value: string) {
    const start = STARTS.find((each) => each.value === value);
    if (start) StagePicks.pickStart(start.value);
  }

  function handleSizePick(value: string) {
    const size = StagePicks.WINDOWS.find((each) => String(each.width) === value);
    if (size) StagePicks.pickSize(size);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 rounded-lg border border-border bg-block-header px-2.5 py-2">
      <Chips name="Side panel" chips={STARTS} picked={picked.start} onPick={handleStartPick} />
      <Chips name="Window" chips={sizes} picked={String(picked.size.width)} onPick={handleSizePick} />
      <span className="text-small text-muted-foreground">{picked.size.name}</span>
    </div>
  );
}

// A row of chips (chips), named name, of which one is picked: radio buttons, so the arrow keys
// move between them. 24px tall, grey until it's the one picked, which is white with near-black
// text.
interface ChipsProps {
  name: string;
  chips: { value: string; label: string }[];
  picked: string;
  onPick: (value: string) => void;
}

function Chips({ name, chips, picked, onPick }: ChipsProps) {
  function handleValueChange(value: string) {
    onPick(value);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="shrink-0 text-small text-muted-foreground">{name}</span>
      <RadioGroup.Root value={picked} onValueChange={handleValueChange} orientation="horizontal" aria-label={name} className="flex min-w-0 flex-wrap gap-0.5">
        {chips.map(({ value, label }) => (
          <RadioGroup.Item
            key={value}
            value={value}
            className="h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
          >
            {label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
