import { ButtonKinds } from '../../../lib/button-kind/buttonKinds';
import type { PressLook } from '../../../lib/press-look/pressLook';
import { PressLooks } from '../../../lib/press-look/pressLooks';
import type { StillState } from '../../../lib/still-state/stillState';

// A button held still at moments of a click (states), a column each: how it is now, and under it
// how an option has it (look). Nothing in it can be pressed, and a screen reader gets the option's
// own words instead, over the demo.
interface StillButtonsProps {
  look: PressLook;
  states: StillState[];
}

export function StillButtons({ look, states }: StillButtonsProps) {
  return (
    <div
      aria-hidden="true"
      inert
      className="grid grid-cols-[auto_repeat(3,minmax(0,1fr))] items-center gap-x-3 gap-y-3 rounded-lg border border-border bg-background px-4 py-3.5"
    >
      <span />
      {states.map(({ label }) => (
        <span key={label} className="text-center text-caption text-muted-foreground">
          {label}
        </span>
      ))}
      {[PressLooks.NOW, look].map((each) => (
        <StillRow key={each.name} look={each} states={states} />
      ))}
    </div>
  );
}

// The buttons of one look (look), after its name.
interface StillRowProps {
  look: PressLook;
  states: StillState[];
}

function StillRow({ look, states }: StillRowProps) {
  return (
    <>
      <span className="text-small font-medium">{look.name}</span>
      {states.map(({ label, pointedAt, pressed, justAfter }) => (
        <span key={label} className="flex justify-center">
          <span
            data-pointed-at={pointedAt || undefined}
            data-pressed={pressed || undefined}
            data-just-after={justAfter || undefined}
            className={`${look.className} ${ButtonKinds.PAGE.className}`}
          >
            New task
          </span>
        </span>
      ))}
    </>
  );
}
