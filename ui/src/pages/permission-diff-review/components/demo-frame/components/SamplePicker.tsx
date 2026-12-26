import { RadioGroup } from 'radix-ui';
import type { SampleChange } from '@/pages/permission-diff-review/lib/interfaces/SampleChange';
import { SampleChanges } from '@/pages/permission-diff-review/lib/sample-changes/sampleChanges';
import { SamplePick } from '@/pages/permission-diff-review/lib/samplePick';

// Which change Claude asks to make in every demo (picked), as a row of chips in a grey band,
// radio buttons, so the arrow keys move between them: 24px tall, grey until it's the one picked,
// which is white with near-black text. A pick changes all the demos, and Claude asks afresh in
// each.
interface SamplePickerProps {
  picked: SampleChange;
}

export function SamplePicker({ picked }: SamplePickerProps) {
  // Radix hands back the value of the chip picked, which is one of the samples' labels.
  function handlePick(label: string) {
    const sample = SampleChanges.ALL.find((each) => each.label === label);
    if (sample) SamplePick.pick(sample);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-border bg-block-header px-2.5 py-2">
      <span className="shrink-0 text-small text-muted-foreground">Change</span>
      <RadioGroup.Root value={picked.label} onValueChange={handlePick} orientation="horizontal" aria-label="Change" className="flex min-w-0 flex-wrap gap-0.5">
        {SampleChanges.ALL.map(({ label }) => (
          <RadioGroup.Item
            key={label}
            value={label}
            className="h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
          >
            {label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
