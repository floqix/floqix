import type { AriaAttributes } from 'react';
import { Switch as RadixSwitch } from 'radix-ui';

// A switch that turns something on or off at once, such as a feature in Settings' In
// development tab. It takes what Radix's Switch takes, such as checked, disabled,
// onCheckedChange and aria-label.
//
// Its look, from a design review, follows the checkbox (Checkbox) and the tabs across
// the top (TabStyles): a 32 by 18px pill in the grey of a meter's track with the hairline
// edge, that turns near-black when on, as a checked checkbox does, and a white 14px thumb
// with an open tab's 1px shadow under it, which slides across. Pointing at it darkens its
// edge while it's enabled; keyboard focus shows the app's grey outline 2px out. Its
// colours and its thumb ease over 150ms. While disabled it fades to 60%.
// It takes whether it's on (checked), what turning it does (onCheckedChange), whether it's
// disabled, and aria- props, but not a className or a style, as its look is its own.
interface SwitchProps extends AriaAttributes {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
}

export function Switch(props: SwitchProps) {
  return (
    <RadixSwitch.Root
      {...props}
      className="inline-flex h-4.5 w-8 shrink-0 cursor-pointer items-center rounded-full border border-border bg-meter-track p-px outline-none transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] enabled:hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none data-[state=checked]:border-primary data-[state=checked]:bg-primary"
    >
      <RadixSwitch.Thumb className="block size-3.5 rounded-full bg-card shadow-elevation-sm transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none data-[state=checked]:translate-x-3.5" />
    </RadixSwitch.Root>
  );
}
