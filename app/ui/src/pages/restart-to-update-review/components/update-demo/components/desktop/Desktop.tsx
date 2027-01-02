import type { DemoRun } from '../../../../lib/demo-run/demoRun';
import { AppWindow } from './components/AppWindow';
import { Taskbar } from './components/Taskbar';

// The desktop of a demo, which has what the scene puts on it: Floqix's window, while it's open, another
// window over it or in its place, or nothing, over a bar with Floqix's icon. It reaches both edges of
// the option's card, so the windows have as much room as they can.
interface DesktopProps {
  run: DemoRun;
}

export function Desktop({ run }: DesktopProps) {
  const { AppView, OtherWindow } = run.scene();

  return (
    <div className="-mx-5 flex h-[420px] flex-col overflow-clip border-y border-border bg-tile-remove">
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-3">
        {AppView && (
          <AppWindow>
            <AppView run={run} />
          </AppWindow>
        )}
        {OtherWindow && (
          <div className="absolute inset-0 flex items-center justify-center p-3">
            <OtherWindow run={run} />
          </div>
        )}
      </div>
      <Taskbar run={run} />
    </div>
  );
}
