import { LoopAnimation } from '@/lib/loopAnimation';
import type { CopyState } from '../lib/copy-state/copyState';

// The icon of how a project's copy is (state; see CopyState), 14px, in its own shape and colour for
// each state. It's hidden from screen readers, as words beside it say the same.
interface CopyIconProps {
  state: CopyState;
}

export function CopyIcon({ state }: CopyIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  return <state.Icon ref={state.busy ? spin : undefined} size={14} aria-hidden="true" className={`shrink-0 ${state.iconTone}`} />;
}
