import { RadioGroup } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// Where a demo signs Claude in: in Add a container, or in a chat that finds Claude signed out.
export type DemoPlace = 'add' | 'chat';

// A choice, as the app's tabs look (TabStyles): 28px tall, 13px medium text, grey and
// darkening as you point at it, until it's the one picked, which is white, with a 1px shadow
// under it and near-black text. Kept whole for Tailwind to find.
const CHOICE =
  'h-7 cursor-pointer rounded-md px-2.5 text-control font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// The two places the app signs Claude in at.
const PLACES: { value: DemoPlace; label: string }[] = [
  { value: 'add', label: 'Add a container' },
  { value: 'chat', label: 'In a chat' },
];

// The bar over a demo: where it plays the sign-in (value), each of which starts it over once
// picked (onPlay), and Start over, which plays the one picked again.
interface PlacePickerProps {
  value: DemoPlace;
  onPlay: (place: DemoPlace) => void;
}

export function PlacePicker({ value, onPlay }: PlacePickerProps) {
  // Radix hands back the value of the choice picked, which is one of the places.
  function handleValueChange(next: string) {
    const picked = PLACES.find((place) => place.value === next);
    if (picked) onPlay(picked.value);
  }

  function handleStartOver() {
    onPlay(value);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <RadioGroup.Root value={value} onValueChange={handleValueChange} orientation="horizontal" aria-label="Where to sign in" className="flex gap-0.5 rounded-lg bg-secondary p-0.5">
        {PLACES.map((place) => (
          <RadioGroup.Item key={place.value} value={place.value} className={CHOICE}>
            {place.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
