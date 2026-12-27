import { Check, Minus } from '@mynaui/icons-react';
import { Checkbox as RadixCheckbox } from 'radix-ui';

// A checkbox, such as each skill's in the Add skills dialog. It takes checked, disabled,
// onCheckedChange and aria-label, which it hands Radix's Checkbox; wrapped in a
// label, a click anywhere on the label checks it. It can be indeterminate too (checked
// 'indeterminate'), as the Tasks page's box that selects every row is while only some are
// selected.
//
// Its look: a 16px square with 4px corners, a faint 4% edge and a fill as near as the
// palette has to 4% at 90%, that turns near-black with a white tick, 12px with a 2.5
// stroke, when checked, or with a white dash when indeterminate, its colours easing over
// 150ms. Pointing at it darkens its edge while it's enabled; keyboard focus shows the
// app's grey outline 2px out. While disabled it fades to 60%.
interface CheckboxProps {
  checked?: RadixCheckbox.CheckedState;
  disabled?: boolean;
  onCheckedChange?: (checked: RadixCheckbox.CheckedState) => void;
  'aria-label'?: string;
}

export function Checkbox(props: CheckboxProps) {
  return (
    <RadixCheckbox.Root
      {...props}
      className="grid size-4 shrink-0 cursor-pointer place-items-center rounded-sm border border-border-strong bg-field text-primary-foreground outline-none transition-[background-color,border-color] duration-150 enabled:hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary"
    >
      <RadixCheckbox.Indicator>
        {props.checked === 'indeterminate' ? <Minus size={12} stroke={2.5} aria-hidden="true" /> : <Check size={12} stroke={2.5} aria-hidden="true" />}
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );
}
