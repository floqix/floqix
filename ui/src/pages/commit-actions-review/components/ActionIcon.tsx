import type { ReactNode } from 'react';
import { IconButton } from '@/components/common/IconButton';
import { DemoTooltip } from './DemoTooltip';

// One of an open commit's actions as an icon (children), in the app's quiet 24px icon
// button (see IconButton), with its name (label) in a tooltip. While it can't be used
// yet, unavailable says why, such as "Not pushed yet": the button is greyed out, and the
// tooltip says why after its name.
interface ActionIconProps {
  label: string;
  unavailable?: string;
  onClick: () => void;
  children: ReactNode;
}

export function ActionIcon({ label, unavailable, onClick, children }: ActionIconProps) {
  function handleClick() {
    onClick();
  }

  if (unavailable) {
    return (
      <DemoTooltip words={label} note={unavailable}>
        <span className="inline-flex shrink-0">
          <IconButton label={`${label}: ${unavailable}`} disabled>
            {children}
          </IconButton>
        </span>
      </DemoTooltip>
    );
  }

  return (
    <IconButton label={label} tooltip={label} onClick={handleClick}>
      {children}
    </IconButton>
  );
}
