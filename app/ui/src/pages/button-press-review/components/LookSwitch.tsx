import { RadioGroup } from 'radix-ui';

// What the buttons under it show, drawn as a page's tabs are: how they are now, or an option, by
// its letter (option), to compare the two in the same place.
interface LookSwitchProps {
  option: string;
  showsNow: boolean;
  onChange: (showsNow: boolean) => void;
}

const NOW = 'Now';

export function LookSwitch({ option, showsNow, onChange }: LookSwitchProps) {
  function handleValueChange(value: string) {
    onChange(value === NOW);
  }

  return (
    <RadioGroup.Root
      value={showsNow ? NOW : option}
      onValueChange={handleValueChange}
      orientation="horizontal"
      aria-label="What the buttons under it show"
      className="flex w-fit shrink-0 gap-0.5 rounded-lg bg-secondary p-0.5"
    >
      {[NOW, option].map((value) => (
        <RadioGroup.Item
          key={value}
          value={value}
          className="h-6 min-w-9 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
        >
          {value}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
