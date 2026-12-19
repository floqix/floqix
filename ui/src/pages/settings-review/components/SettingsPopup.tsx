import type { ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SideTabs } from './SideTabs';

// Settings as a popup over the small window, as the app's popups open over it: the
// window dimmed behind it (scrim), and a white panel with 10px corners, the faint edge and
// the soft shadow, growing in from 95% as it fades in. Down its left, on the sidebar's
// grey, "Settings" and its tabs; on its right, the open tab's content (children), which
// scrolls on its own, and a ✕ that closes it (onClose).
interface SettingsPopupProps {
  onClose: () => void;
  children: ReactNode;
}

export function SettingsPopup({ onClose, children }: SettingsPopupProps) {
  function handleClose() {
    onClose();
  }

  return (
    <div className="absolute inset-0 z-10 flex animate-in items-center justify-center bg-scrim duration-100 fade-in-0">
      <div
        role="dialog"
        aria-label="Settings"
        className="flex h-[380px] w-[680px] animate-in overflow-hidden rounded-[10px] border border-border-overlay bg-popover shadow-popover duration-150 fade-in-0 zoom-in-95"
      >
        <div className="flex w-[180px] shrink-0 flex-col gap-2 bg-sidebar p-2">
          <p className="px-2.5 pt-2 pb-1 text-body font-semibold text-foreground">Settings</p>
          <SideTabs />
        </div>
        <div className="relative min-w-0 flex-1 overflow-y-auto pt-5 pr-3 pb-5 pl-1 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <span className="absolute top-3 right-3">
            <IconButton label="Close" onClick={handleClose}>
              <X size={14} aria-hidden="true" />
            </IconButton>
          </span>
          {children}
        </div>
      </div>
    </div>
  );
}
