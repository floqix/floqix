import { RadioGroup } from 'radix-ui';
import type { DemoChoice } from '../../../lib/interfaces/DemoChoice';

// A few things to pick one of over a demo (choices), none of it part of the design: a row of radio
// buttons drawn as a page's tabs are, which wrap where the demo is narrow. label is what they're for,
// to a screen reader.
interface ChoicePickerProps<T extends DemoChoice> {
  label: string;
  choices: T[];
  picked: T;
  onPick: (choice: T) => void;
}

export function ChoicePicker<T extends DemoChoice>({ label, choices, picked, onPick }: ChoicePickerProps<T>) {
  function handleValueChange(value: string) {
    const choice = choices.find((each) => each.label === value);
    if (choice) onPick(choice);
  }

  return (
    <RadioGroup.Root value={picked.label} onValueChange={handleValueChange} aria-label={label} className="flex w-fit flex-wrap gap-0.5 rounded-lg bg-secondary p-0.5">
      {choices.map((choice) => (
        <RadioGroup.Item
          key={choice.label}
          value={choice.label}
          className="h-6 cursor-pointer rounded-md px-2 text-small font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
        >
          {choice.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
