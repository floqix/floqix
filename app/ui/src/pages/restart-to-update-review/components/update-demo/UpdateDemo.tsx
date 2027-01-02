import { useEffect, useState } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { Clock } from '@/lib/clock';
import { DemoRun } from '../../lib/demo-run/demoRun';
import type { DemoScenario } from '../../lib/demo-scenario/demoScenario';
import { DemoScenarios } from '../../lib/demo-scenario/demoScenarios';
import type { DemoSystem } from '../../lib/demo-system/demoSystem';
import { DemoSystems } from '../../lib/demo-system/demoSystems';
import type { DemoSetup } from '../../lib/interfaces/DemoSetup';
import type { UpdatePlan } from '../../lib/update-plan/updatePlan';
import { ChoicePicker } from './components/ChoicePicker';
import { DemoStatus } from './components/DemoStatus';
import { Desktop } from './components/desktop/Desktop';
import { WaitChart } from './components/wait-chart/WaitChart';

// A demo of an option (letter), which plays what's on screen from Restart to update until Floqix is
// open again (plan): over it, the operating system it shows, what comes of the update and, where
// there's one, whether the installer shows its own window; the desktop, with Floqix on it; what goes
// on, with how many seconds have gone by; and how much of the wait something on screen accounts for,
// beside how it is now. Picking anything starts the demo again.
interface UpdateDemoProps {
  letter: string;
  plan: UpdatePlan;
}

export function UpdateDemo({ letter, plan }: UpdateDemoProps) {
  const [run, setRun] = useState(() => new DemoRun(plan, { system: DemoSystems.WINDOWS, scenario: DemoScenarios.INSTALLS, installerWindow: true }));
  const { system, scenario, installerWindow } = run.setup;
  const canShowInstaller = plan.leavesRoomForInstaller && system.installerWindowUntil !== undefined;
  // What the wait is once the version installs, whatever you've picked to come of it. So the chart has
  // no line for where the demo has got to while it plays one that fails.
  const whenInstalled = plan.scenes({ ...run.setup, scenario: scenario.fails ? DemoScenarios.INSTALLS : scenario });
  DemoRun.useChanges(run);
  Clock.useNow(100, run.isPlaying());

  useEffect(() => () => run.stop(), [run]);

  function startWith(setup: DemoSetup) {
    setRun(new DemoRun(plan, setup));
  }

  function handleSystem(picked: DemoSystem) {
    startWith({ ...run.setup, system: picked });
  }

  function handleScenario(picked: DemoScenario) {
    startWith({ ...run.setup, scenario: picked });
  }

  function handleInstallerWindow(checked: boolean | 'indeterminate') {
    startWith({ ...run.setup, installerWindow: checked === true });
  }

  return (
    <div className="@container flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <ChoicePicker label="Operating system" choices={DemoSystems.ALL} picked={system} onPick={handleSystem} />
        <ChoicePicker label="What comes of the update" choices={plan.scenarios} picked={scenario} onPick={handleScenario} />
        {canShowInstaller && (
          <label className="flex cursor-pointer items-center gap-2 text-small text-foreground">
            <Checkbox checked={installerWindow} onCheckedChange={handleInstallerWindow} />
            Show the installer's own window
          </label>
        )}
      </div>
      <Desktop run={run} />
      <DemoStatus run={run} />
      <WaitChart letter={letter} scenes={whenInstalled} now={system.opensAfter} elapsed={scenario.fails ? 0 : run.elapsed()} />
    </div>
  );
}
