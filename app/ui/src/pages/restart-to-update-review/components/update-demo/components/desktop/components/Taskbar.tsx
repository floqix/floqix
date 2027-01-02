import type { DemoRun } from '../../../../../lib/demo-run/demoRun';
import { AppIcon } from '../../../../AppIcon';

// The bar at the foot of a demo's desktop, the taskbar or the Dock: Floqix's icon, with a line under it
// while Floqix or another window of its own is open. Once an install has failed and left Floqix closed,
// the icon opens it.
interface TaskbarProps {
  run: DemoRun;
}

export function Taskbar({ run }: TaskbarProps) {
  const { AppView, OtherWindow } = run.scene();
  const open = AppView !== undefined || OtherWindow !== undefined;
  const canOpen = !open && !run.isPlaying();

  function handleOpen() {
    run.openFloqix();
  }

  return (
    <div className="flex h-11 shrink-0 items-center justify-center border-t border-border bg-sidebar">
      <button
        type="button"
        aria-label="Open Floqix"
        disabled={!canOpen}
        onClick={handleOpen}
        className="relative grid size-9 cursor-pointer place-items-center rounded-md outline-none hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-interactive-active disabled:pointer-events-none"
      >
        <AppIcon size={24} />
        {open && <span className="absolute bottom-0 h-0.75 w-4 rounded-full bg-accent-blue" />}
      </button>
    </div>
  );
}
