import { Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import { DemoVersions } from '../lib/demoVersions';
import { AppIcon } from './AppIcon';

// Everything under the title bar while Floqix restarts to update: what's going on, that Floqix comes
// back by itself, and about how long that takes, in the place of the sidebar and the chat, wherever in
// the app you selected Restart to update.
export function UpdatingView() {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  return (
    <div role="status" className="mx-2 mb-2 flex min-h-0 flex-1 flex-col items-center justify-center gap-4 rounded-[12px] bg-background px-6 text-center">
      <AppIcon size={56} />
      <div className="flex flex-col items-center gap-1.5">
        <p className="text-state-heading text-foreground">Installing Floqix {DemoVersions.NEW}</p>
        <p className="max-w-[44ch] text-label text-balance text-muted-foreground">Floqix closes and opens again by itself, usually within 30 seconds.</p>
      </div>
      <Spinner ref={spin} size={18} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0 text-foreground" />
    </div>
  );
}
