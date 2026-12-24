import { useId } from 'react';
import { RadioGroup } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';

// A choice, drawn as a tab is (see TabStyles), but as a radio button, whose state Radix
// calls checked: 28px tall, 13px medium text, grey and darkening as you point at it,
// until it's the one picked, which is white, with a 1px shadow under it and near-black
// text. Changes ease over 150ms. Keyboard focus shows the app's grey outline 2px out.
// Kept whole for Tailwind to find.
const CHOICE =
  'h-7 cursor-pointer rounded-md px-3 text-control font-medium tabular-nums whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// A setting of a demo, such as the side panel's width: its name (label), in grey, then
// its choices side by side (choices, each a value and the words for it), the one picked
// (value) going to onChange. The arrow keys move between them, as in any group of radio
// buttons.
interface DemoChoiceProps {
  label: string;
  choices: { value: string; words: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function DemoChoice({ label, choices, value, onChange }: DemoChoiceProps) {
  // The review shows several demos, so each label has its own ID.
  const labelId = useId();

  function handleValueChange(next: string) {
    onChange(next);
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      <span id={labelId} className="text-small text-muted-foreground">
        {label}
      </span>
      <RadioGroup.Root
        value={value}
        onValueChange={handleValueChange}
        aria-labelledby={labelId}
        orientation="horizontal"
        className={`${TabStyles.LIST} grid-flow-col`}
      >
        {choices.map((choice) => (
          <RadioGroup.Item key={choice.value} value={choice.value} className={CHOICE}>
            {choice.words}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
