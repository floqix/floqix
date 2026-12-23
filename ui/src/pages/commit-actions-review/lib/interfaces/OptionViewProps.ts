import type { RefObject } from 'react';
import type { DemoCommit } from './DemoCommit.ts';

// What an option's view of an open commit gets from the demo around it (see OptionDemo):
// the commit; the ref its back arrow takes (backArrow), so it has the focus as the view
// opens; and what its back arrow, and its arrows to the newer and older commits, call,
// those two missing at the newest and the oldest, which turns their arrow off.
export interface OptionViewProps {
  commit: DemoCommit;
  backArrow: RefObject<HTMLButtonElement | null>;
  onNewer?: () => void;
  onOlder?: () => void;
  onBack: () => void;
}
