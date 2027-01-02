import { useId } from 'react';
import { ArrowUp } from '@mynaui/icons-react';
import { ButtonKinds } from '../lib/button-kind/buttonKinds';
import type { PressLook } from '../lib/press-look/pressLook';
import { PressLooks } from '../lib/press-look/pressLooks';
import { PressButton } from './PressButton';

// How the app's filled buttons answer a click now, and in options A to D, a row each, to press one
// right after another: every column is the same button, the two black ones first. Where there's no
// room for a row's name beside its buttons, it's over them.
export function PressComparison() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-subtitle">Try them one after another</h3>
        <p className="max-w-[72ch] text-review-text">
          Click down a column, or Tab to a button and press Enter or Space. In A to D, a press shows at once and for at least a tenth of a second, so you see a quick tap
          too, and it stops if you slide off the button, where letting go clicks nothing.
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {PressLooks.ALL.map((look) => (
          <LookRow key={look.name} look={look} />
        ))}
      </div>
    </div>
  );
}

// One look's row (look): its name, and what pressing does, beside its buttons.
interface LookRowProps {
  look: PressLook;
}

function LookRow({ look }: LookRowProps) {
  const nameId = useId();

  return (
    <div role="group" aria-labelledby={nameId} className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
      <p id={nameId} className="flex w-60 shrink-0 gap-2">
        <span className="w-8 font-medium">{look.name}</span>
        <span className="text-review-text">{look.summary}</span>
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <PressButton look={look} kind={ButtonKinds.PAGE}>
          New task
        </PressButton>
        <PressButton look={look} kind={ButtonKinds.SEND} label="Send message">
          <ArrowUp size={14} aria-hidden="true" />
        </PressButton>
        <PressButton look={look} kind={ButtonKinds.PAGE_SECOND}>
          Cancel
        </PressButton>
        <PressButton look={look} kind={ButtonKinds.PAGE_RED}>
          Delete
        </PressButton>
        <PressButton look={look} kind={ButtonKinds.ALLOW}>
          Allow once
        </PressButton>
      </div>
    </div>
  );
}
