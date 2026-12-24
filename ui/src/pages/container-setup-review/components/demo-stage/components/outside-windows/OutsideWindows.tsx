import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { BrowserWindow } from './components/BrowserWindow';
import { TerminalWindow } from './components/TerminalWindow';

// What you'd have open beside the app: the other computer's terminal, or, where there's
// nothing to run in one, a line that says so, and your browser.
interface OutsideWindowsProps {
  setup: PretendSetup;
}

export function OutsideWindows({ setup }: OutsideWindowsProps) {
  const { setupCase } = setup.state();

  let nothingToRun: string | null = null;
  if (setupCase === 'this') nothingToRun = 'Nothing to run in a terminal. The app starts the container itself, with Docker.';
  else if (setupCase === 'signed-out') nothingToRun = 'Nothing to run in a terminal any more. Signing in takes only your browser.';

  return (
    <aside aria-label="Outside the app" className="flex flex-col gap-2">
      <p className="text-small font-medium text-muted-foreground">Outside the app</p>
      <div className="grid grid-cols-2 items-start gap-3 @min-[920px]:grid-cols-1">
        {nothingToRun ? (
          <p className="rounded-[10px] border border-dashed border-border px-4 py-5 text-center text-small-relaxed text-muted-foreground">{nothingToRun}</p>
        ) : (
          <TerminalWindow setup={setup} />
        )}
        <BrowserWindow setup={setup} />
      </div>
    </aside>
  );
}
