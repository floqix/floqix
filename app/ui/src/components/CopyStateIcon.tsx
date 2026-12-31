import type { ReactNode } from 'react';
import { CheckCircle, DangerCircle, DangerTriangle, FolderX, MinusCircle, QuestionCircle, Spinner, WifiOff } from '@mynaui/icons-react';
import type { CopyState } from '@/components/skills-page/lib/copy-state/copyState';
import { LoopAnimation } from '@/lib/loopAnimation';

// How a project's copy of something you've added is (state; see CopyState), as a 14px icon, on the
// Skills page and on a project's, whose shape says it as well as its colour does: a green check in
// a ring once it's synced; an orange triangle, as a copy that's out of sync needs you, or something
// that can't be copied; a red circle for one that couldn't be synced; in grey, Wi-Fi crossed out
// for a project that's offline, a question mark for one that Floqix can't check, a folder with an ✕
// for one whose folder isn't there, and a minus in a ring for one that you've turned it off in;
// and, while it's being checked or synced, a grey spinner, turning. Screen readers skip it: the
// words beside it say the rest.
interface CopyStateIconProps {
  state: CopyState;
}

// Each state's icon, by its text, but for those that Floqix is at work in. The icons are React's, so
// they're here, in the page, rather than in the state's class, which the main process runs too.
const ICONS = new Map<string, ReactNode>([
  ['synced', <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />],
  ['older', <DangerTriangle size={14} aria-hidden="true" className="shrink-0 text-warning" />],
  ['edited', <DangerTriangle size={14} aria-hidden="true" className="shrink-0 text-warning" />],
  ['different', <DangerTriangle size={14} aria-hidden="true" className="shrink-0 text-warning" />],
  ['missing', <DangerTriangle size={14} aria-hidden="true" className="shrink-0 text-warning" />],
  ['uncopiable', <DangerTriangle size={14} aria-hidden="true" className="shrink-0 text-warning" />],
  ['failed', <DangerCircle size={14} aria-hidden="true" className="shrink-0 text-destructive" />],
  ['offline', <WifiOff size={14} aria-hidden="true" className="shrink-0 text-passive" />],
  ['outdated', <QuestionCircle size={14} aria-hidden="true" className="shrink-0 text-passive" />],
  ['no-folder', <FolderX size={14} aria-hidden="true" className="shrink-0 text-passive" />],
  ['off', <MinusCircle size={14} aria-hidden="true" className="shrink-0 text-passive" />],
]);

export function CopyStateIcon({ state }: CopyStateIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  if (state.busy) return <Spinner ref={spin} size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
  return ICONS.get(state.text);
}
