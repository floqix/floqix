import { useState } from 'react';
import type { PressLook } from '../../lib/press-look/pressLook';
import { PressLooks } from '../../lib/press-look/pressLooks';
import type { StillState } from '../../lib/still-state/stillState';
import { LookSwitch } from '../LookSwitch';
import { SampleScreens } from './components/SampleScreens';
import { StillButtons } from './components/StillButtons';

// A demo of how an option shows a press (look): a button held still at moments of a click (states),
// beside how it is now, and under it the app's black buttons to press, as the option has them or as
// they are now.
interface PressDemoProps {
  look: PressLook;
  states: StillState[];
}

export function PressDemo({ look, states }: PressDemoProps) {
  const [showsNow, setShowsNow] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <StillButtons look={look} states={states} />
      <div className="mt-1 flex items-center justify-between gap-4">
        <p className="text-small-relaxed text-pretty text-muted-foreground">Click these, or Tab to one and press Enter or Space.</p>
        <LookSwitch option={look.name} showsNow={showsNow} onChange={setShowsNow} />
      </div>
      <SampleScreens look={showsNow ? PressLooks.NOW : look} />
    </div>
  );
}
