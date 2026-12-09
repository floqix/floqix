import { ChevronDown } from '@mynaui/icons-react';

// The colours the chevron can take (tone): the text's around it, the muted grey, or the
// chat's grey (64% of near-black).
const TONES = {
  inherit: '',
  muted: 'text-muted-foreground',
  chat: 'text-chat-muted',
};

// The arrow on something that folds away, such as the sidebar's list of sessions or the
// queued messages over the text box: a 14px chevron that points down while it's open
// and right while it's folded (open). It's only a picture, hidden from screen readers:
// put it in the button that folds the thing, which says whether it's open
// (aria-expanded). It takes the colour of the text around it, or the muted grey
// (tone="muted") or the chat's grey (tone="chat"). It turns at once, as on the queued
// messages, or over 150ms (animated), as the sidebar's headings turn theirs.
interface CollapseChevronProps {
  open: boolean;
  tone?: keyof typeof TONES;
  animated?: boolean;
}

export function CollapseChevron({ open, tone = 'inherit', animated = false }: CollapseChevronProps) {
  return (
    <ChevronDown
      size={14}
      aria-hidden="true"
      className={`shrink-0 ${TONES[tone]} ${animated ? 'transition-transform duration-150' : ''} ${open ? '' : '-rotate-90'}`}
    />
  );
}
