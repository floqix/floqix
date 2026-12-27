import type { AriaAttributes } from 'react';
import { RadioGroup } from 'radix-ui';

// A radio button, one of the choices in a Radix RadioGroup.Root, such as each copy of a
// skill in the Add skills dialog. It takes what Radix's RadioGroup.Item takes, such as
// value, disabled and aria-label; wrapped in a label, a click anywhere on the label
// picks it.
//
// Its look: the Checkbox's, round: a 16px circle with a faint 4% edge and a fill as near
// as the palette has to 4% at 90%, that turns near-black with a 6px near-white dot when
// picked, its colours easing over 150ms. Pointing at it darkens its edge while it's
// enabled; keyboard focus shows the app's grey outline 2px out. While disabled it fades
// to 60%.
// It takes the choice it stands for (value), whether it's disabled, and aria- props, but
// not a className or a style, as its look is its own.
interface RadioItemProps extends AriaAttributes {
  value: string;
  disabled?: boolean;
  id?: string;
}

export function RadioItem(props: RadioItemProps) {
  return (
    <RadioGroup.Item
      {...props}
      className="grid size-4 shrink-0 cursor-pointer place-items-center rounded-full border border-border-strong bg-field outline-none transition-[background-color,border-color] duration-150 enabled:hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
    >
      <RadioGroup.Indicator className="block size-1.5 rounded-full bg-primary-foreground" />
    </RadioGroup.Item>
  );
}
