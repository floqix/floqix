import { LoopAnimation } from '@/lib/loopAnimation';
import type { CopyState } from '../lib/copy-state/copyState';

// The icon of how a project's copy of a skill is (state; see CopyState), 14px, in its own shape
// and colour for each state: a green check, an orange triangle, a red circle, grey Wi-Fi crossed
// out, or the spinner, turning. It's hidden from screen readers, as words say the same.
interface SyncIconProps {
  state: CopyState;
}

export function SyncIcon({ state }: SyncIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  return <state.Icon ref={state.busy ? spin : undefined} size={14} aria-hidden="true" className={`shrink-0 ${state.iconTone}`} />;
}
