import { CheckCircle, ClockCircle, DangerCircle, Spinner } from '@mynaui/icons-react';
import type { SkillSyncState } from '@/lib/bridge';
import { LoopAnimation } from '@/lib/loopAnimation';

// The icon of how a skill stands on a container or host it's synced to, 14px: a green check
// once it's synced, a spinner while it's copied, a grey clock while it waits for its host,
// and a red alert when it couldn't be copied. Each has a shape of its own, so the colour is
// never the only sign, and it's decorative, as the words beside it say the same.
interface SyncIconProps {
  state: SkillSyncState;
}

export function SyncIcon({ state }: SyncIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (state === 'syncing') return <Spinner ref={spin} size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
  if (state === 'synced') return <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />;
  if (state === 'failed') return <DangerCircle size={14} aria-hidden="true" className="shrink-0 text-destructive" />;
  return <ClockCircle size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
