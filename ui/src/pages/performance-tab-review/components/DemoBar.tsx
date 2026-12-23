import { useId } from 'react';
import { RadioGroup } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';

// The side panel's widths a demo can take, in px: as narrow as the panel goes, as wide as
// it starts, and wide (see ChatSidePanel).
const WIDTHS = [340, 500, 700];

// A width to pick, drawn as a tab is (see TabStyles), but as a radio button, whose state
// Radix calls checked: 28px tall, 13px medium text, grey and darkening as you point at it,
// until it's the one picked, which is white, with a 1px shadow under it and near-black
// text. Changes ease over 150ms. Keyboard focus shows the app's grey outline 2px out.
// Kept whole for Tailwind to find.
const WIDTH_CHOICE =
  'h-7 cursor-pointer rounded-md text-control font-medium tabular-nums outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// The line over a demo: what to try (hint), in grey, and the side panel's width, of three
// (WIDTHS), the one picked (width) going to onWidthChange. The arrow keys move between the
// widths, as in any group of radio buttons.
interface DemoBarProps {
  hint: string;
  width: number;
  onWidthChange: (width: number) => void;
}

export function DemoBar({ hint, width, onWidthChange }: DemoBarProps) {
  // The review shows a demo bar over each option, so each label has its own ID.
  const labelId = useId();

  // Radix hands back the value of the width picked, which is one of WIDTHS.
  function handleValueChange(value: string) {
    const picked = WIDTHS.find((each) => String(each) === value);
    if (picked) onWidthChange(picked);
  }

  return (
    <div className="flex items-center gap-3">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      <span id={labelId} className="shrink-0 text-small text-muted-foreground">
        Panel width
      </span>
      <RadioGroup.Root
        value={String(width)}
        onValueChange={handleValueChange}
        aria-labelledby={labelId}
        orientation="horizontal"
        className={`${TabStyles.LIST} w-[216px] shrink-0 grid-cols-3`}
      >
        {WIDTHS.map((each) => (
          <RadioGroup.Item key={each} value={String(each)} className={WIDTH_CHOICE}>
            {each} px
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
