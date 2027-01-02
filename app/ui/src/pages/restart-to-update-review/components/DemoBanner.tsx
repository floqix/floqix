import type { ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';

// A banner at the top of a demo's chat, drawn as the app's is (see Banner), which would line up with
// the app's own panel rather than the demo's. Its icon is red for a problem. Its ✕ can't be used while
// Floqix restarts (closeDisabled).
interface DemoBannerProps {
  icon: ReactNode;
  problem?: boolean;
  children: ReactNode;
  actions: ReactNode;
  closeDisabled?: boolean;
  onClose?: () => void;
}

export function DemoBanner({ icon, problem = false, children, actions, closeDisabled = false, onClose }: DemoBannerProps) {
  function handleClose() {
    onClose?.();
  }

  return (
    <div
      role="status"
      className="flex shrink-0 items-start gap-2.5 rounded-[10px] border border-border bg-card py-1.75 pr-2 pl-3 shadow-elevation-sm"
    >
      <span className={`flex h-7 shrink-0 items-center ${problem ? 'text-destructive' : 'text-accent-blue'}`}>{icon}</span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5">
        <p className="min-w-0 flex-auto py-1 text-control wrap-anywhere text-foreground">{children}</p>
        <div className="flex min-h-7 flex-wrap items-center gap-x-2.5">{actions}</div>
      </div>
      <span className="flex h-7 shrink-0 items-center">
        <IconButton label="Close banner" disabled={closeDisabled} onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </span>
    </div>
  );
}
