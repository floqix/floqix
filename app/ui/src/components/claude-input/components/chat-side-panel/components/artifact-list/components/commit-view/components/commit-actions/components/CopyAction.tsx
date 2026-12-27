import type { ComponentType } from 'react';
import { Check } from '@mynaui/icons-react';
import type { MynaIconsProps } from '@mynaui/icons-react';
import { CopiedCheck } from '@/components/common/lib/copiedCheck';
import { IconButton } from '@/components/common/IconButton';

// One of the icons in an open commit's row of actions (see CommitActions), which copies
// something of the commit, such as its hash: its name (label), its icon (Icon), and what
// it copies (text), asked for as you click, as git may not have given it yet, or '' when
// there's nothing to copy, and then a click does nothing. A copy that
// worked swaps the icon for a green check for 1.4s, as a CopyButton's does; one that
// didn't says nothing, rather than claim a copy that didn't happen. While there's nothing
// to copy, unavailable says why: it's disabled, and its tooltip says why after its name.
//
// Its look is the app's quiet 24px icon button (see IconButton), with a 14px icon.
interface CopyActionProps {
  label: string;
  text: () => Promise<string>;
  unavailable?: string;
  Icon: ComponentType<MynaIconsProps>;
}

export function CopyAction({ label, text, unavailable, Icon }: CopyActionProps) {
  const check = CopiedCheck.useCopiedCheck();
  const copied = check.shown();
  const name = copied ? 'Copied' : label;

  async function handleClick() {
    const copying = await text();
    if (copying === '') return;
    window.clipboard.writeText(copying).then(
      () => check.show(),
      () => {},
    );
  }

  const tooltip = unavailable ? (
    <span className="flex items-center gap-2">
      {label}
      <span className="text-muted-foreground">{unavailable}</span>
    </span>
  ) : (
    name
  );

  return (
    <IconButton label={unavailable ? `${label}: ${unavailable}` : name} tooltip={tooltip} disabled={unavailable !== undefined} onClick={handleClick}>
      {copied ? <Check size={14} aria-hidden="true" className="text-success" /> : <Icon size={14} aria-hidden="true" />}
    </IconButton>
  );
}
