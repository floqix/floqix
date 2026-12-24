import { CheckCircle, ClockCircle, DangerCircle, Minus, Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { SyncState } from '@/pages/skill-sync-review/lib/demoSync';

// The icon of how a skill stands on a target, 14px: a green check once it's synced, a
// spinner while it's copied, a grey clock while it waits for its host, a red alert when it
// failed, and a faint dash where it isn't synced. Each has a shape of its own, so the
// colour is never the only sign, and the words beside it say the same.
interface SyncIconProps {
  state: SyncState;
}

export function SyncIcon({ state }: SyncIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (state === 'syncing') return <Spinner ref={spin} size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
  if (state === 'synced') return <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />;
  if (state === 'failed') return <DangerCircle size={14} aria-hidden="true" className="shrink-0 text-destructive" />;
  if (state === 'waiting') return <ClockCircle size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
  return <Minus size={14} aria-hidden="true" className="shrink-0 text-passive" />;
}
