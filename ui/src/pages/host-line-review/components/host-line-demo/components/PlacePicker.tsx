import { RadioGroup } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { HostPlace } from '@/pages/host-line-review/lib/demoHosts';

// A choice, as the Add a host popup's tabs look: 28px tall, 13px medium text, grey and
// darkening as you point at it, until it's the one picked, which is white, with a 1px
// shadow under it and near-black text. Kept whole for Tailwind to find.
const CHOICE =
  'h-7 cursor-pointer rounded-md px-2.5 text-control font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// The places a demo's host can be, in the order the choices show.
const PLACES: { value: HostPlace; label: string }[] = [
  { value: 'network', label: 'On your network' },
  { value: 'cloud', label: 'In a cloud' },
  { value: 'router', label: "Behind your router, while you're out" },
];

// The bar over a demo: where its host is (place), as three choices in a light grey
// track, which go to onPlaceChange; and at the bar's end Start over (onStartOver), which
// puts the popup back as it opens.
interface PlacePickerProps {
  place: HostPlace;
  onPlaceChange: (place: HostPlace) => void;
  onStartOver: () => void;
}

export function PlacePicker({ place, onPlaceChange, onStartOver }: PlacePickerProps) {
  // Radix hands back the value of the choice picked, which is one of the places.
  function handleValueChange(next: string) {
    const picked = PLACES.find((each) => each.value === next);
    if (picked) onPlaceChange(picked.value);
  }

  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-small text-muted-foreground">The host is</span>
        <RadioGroup.Root
          value={place}
          onValueChange={handleValueChange}
          orientation="horizontal"
          aria-label="Where the host is"
          className="flex gap-0.5 rounded-lg bg-secondary p-0.5"
        >
          {PLACES.map((each) => (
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
