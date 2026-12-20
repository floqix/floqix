import { RadioGroup } from 'radix-ui';

// The track and its choices, as the Add a host popup draws its tabs, a size smaller: the
// grey track, and the choice picked white, raised by a 1px line under it, with
// near-black text, the others grey, darkening as you point at them. Kept whole for
// Tailwind to find.
const TRACK = 'inline-flex shrink-0 gap-0.5 rounded-lg bg-secondary p-0.5';
const CHOICE =
  'h-6 cursor-pointer rounded-md px-2.5 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// A switch over a demo, such as which ask it shows: its name (label) in grey, then its
// choices (options) side by side on a track, of which one is picked (value). The one
// picked goes to onChange. The arrow keys move between them, as in any group of radio
// buttons.
interface DemoSwitchProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function DemoSwitch<T extends string>({ label, options, value, onChange }: DemoSwitchProps<T>) {
  // Radix hands back the picked choice's value as a string, which is one of options'.
  function handleValueChange(next: string) {
    const option = options.find((each) => each.value === next);
    if (option) onChange(option.value);
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-small text-muted-foreground">{label}</span>
      <RadioGroup.Root value={value} onValueChange={handleValueChange} aria-label={label} orientation="horizontal" className={TRACK}>
        {options.map((option) => (
          <RadioGroup.Item key={option.value} value={option.value} className={CHOICE}>
            {option.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
