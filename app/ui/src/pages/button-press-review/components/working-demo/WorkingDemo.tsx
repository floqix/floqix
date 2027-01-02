import { useState } from 'react';
import { ButtonKinds } from '../../lib/button-kind/buttonKinds';
import { PressLooks } from '../../lib/press-look/pressLooks';
import { LookSwitch } from '../LookSwitch';
import { PressButton } from '../PressButton';
import { ProjectSettingsSample } from './components/ProjectSettingsSample';
import { SlowButton } from './components/SlowButton';

// Option E, which goes with any of the others: the two black buttons that wait for a host without
// saying so, Save on a project's Settings tab and Create project in New project, as they'd say so,
// pressed as option B has it, which the review recommends with it, or as they are now.
export function WorkingDemo() {
  const [showsNow, setShowsNow] = useState(false);
  const look = showsNow ? PressLooks.NOW : PressLooks.SHRINK;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <p className="text-small-relaxed text-pretty text-muted-foreground">Click Save, then Create project. The host they wait for takes 2 seconds.</p>
        <LookSwitch option="E" showsNow={showsNow} onChange={setShowsNow} />
      </div>
      <div key={look.name} className="flex flex-col gap-4 rounded-lg border border-border bg-background p-4">
        <ProjectSettingsSample look={look} saysSo={!showsNow} />
        <div className="flex flex-col gap-4 rounded-[10px] border border-border bg-popover p-4">
          <span className="text-body font-semibold">New project on build-box</span>
          <div className="flex justify-end gap-2">
            <PressButton look={look} kind={ButtonKinds.CANCEL}>
              Cancel
            </PressButton>
            <SlowButton look={look} kind={ButtonKinds.DIALOG} label="Create project" working={showsNow ? undefined : 'Creating…'} fades />
          </div>
        </div>
      </div>
    </div>
  );
}
