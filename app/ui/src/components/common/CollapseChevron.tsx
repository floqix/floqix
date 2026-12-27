import { ChevronDown } from '@mynaui/icons-react';
import type { ChevronTone } from '@/components/common/lib/chevron-tone/chevronTone';
import { ChevronTones } from '@/components/common/lib/chevron-tone/chevronTones';

// The arrow on something that folds away, such as the sidebar's list of sessions or the
// queued messages over the text box: a 14px chevron that points down while it's open
// and right while it's folded (open). It's decorative, so hidden from screen readers:
// put it in the button that folds the thing, which says whether it's open
// (aria-expanded). It takes the colour of the text around it, or the muted grey or the
// chat's grey (tone, see ChevronTone). It turns at once, as on the queued messages, or
// over 150ms (animated), as the sidebar's headings turn theirs.
interface CollapseChevronProps {
  open: boolean;
  tone?: ChevronTone;
  animated?: boolean;
}

export function CollapseChevron({ open, tone = ChevronTones.INHERITED, animated = false }: CollapseChevronProps) {
  return (
    <ChevronDown
      size={14}
      aria-hidden="true"
      className={`shrink-0 ${tone.colorClass} ${animated ? 'transition-transform duration-150' : ''} ${open ? '' : '-rotate-90'}`}
    />
  );
}
