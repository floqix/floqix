import { Switch } from 'radix-ui';

// A switch that turns something on or off at once (on), such as an experiment, which
// screen readers hear as label. Flipping it reports where it went through onSwitch.
// While disabled, it keeps its place, faded, and takes no clicks.
//
// The app has no switch yet, so its look follows its checkbox (Checkbox) and its tabs
// (TabStyles): a 32 by 18px pill, in the grey of a meter's track with the hairline edge,
// that turns near-black when on, as a checked checkbox does, and a white 14px knob with
// an open tab's 1px shadow under it, which slides across. Pointing at it darkens its
// edge; keyboard focus shows the app's grey outline 2px out. Changes ease over 150ms.
interface ToggleSwitchProps {
  on: boolean;
  label: string;
  disabled?: boolean;
  onSwitch: (on: boolean) => void;
}

export function ToggleSwitch({ on, label, disabled = false, onSwitch }: ToggleSwitchProps) {
  function handleCheckedChange(checked: boolean) {
    onSwitch(checked);
  }

  return (
    <Switch.Root
      checked={on}
      disabled={disabled}
      aria-label={label}
      onCheckedChange={handleCheckedChange}
      className="inline-flex h-4.5 w-8 shrink-0 cursor-pointer items-center rounded-full border border-border bg-meter-track p-px outline-none transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] enabled:hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none data-[state=checked]:border-primary data-[state=checked]:bg-primary"
    >
      <Switch.Thumb className="block size-3.5 rounded-full bg-card shadow-elevation-sm transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none data-[state=checked]:translate-x-3.5" />
    </Switch.Root>
  );
}
