import type { SceneProps } from '../lib/interfaces/SceneProps';
import { AppIcon } from './AppIcon';

// The window of Floqix's installer on Windows, which the app now starts without one: roughly as
// electron-builder's installer draws it, small and grey, with a bar that fills as it goes. Nothing of
// it is ours to design.
export function InstallerWindow({ run }: SceneProps) {
  return (
    <div role="status" className="flex w-full max-w-[340px] flex-col rounded-md border border-border bg-secondary shadow-popover">
      <p className="flex items-center gap-2 rounded-t-md bg-card px-3 py-1.5 text-small text-foreground">
        <AppIcon size={14} />
        Floqix Setup
      </p>
      <div className="flex flex-col gap-5 p-4">
        <p className="flex items-center gap-3 text-small text-foreground">
          <AppIcon size={32} />
          Installing, please wait…
        </p>
        <span className="h-3 w-full border border-border bg-card">
          <span className="block h-full bg-success" style={{ width: `${100 * run.sceneProgress()}%` }} />
        </span>
      </div>
    </div>
  );
}
