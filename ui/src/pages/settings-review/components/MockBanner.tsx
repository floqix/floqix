import { ArrowUpCircle, X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { SettingsSimulation } from '../lib/settingsSimulation';

// The update banner as the app draws it (see UpdateBanner), at the top of the small
// window's centre panel. Its What's new and Update do nothing here; its ✕ closes it
// (onClose), which in the app hides it for good, even after a restart.
interface MockBannerProps {
  onClose: () => void;
}

export function MockBanner({ onClose }: MockBannerProps) {
  function handleClose() {
    onClose();
  }

  return (
    <div className="mx-auto w-full max-w-[560px] shrink-0 px-4 pt-3">
      <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-border bg-card pr-2 pl-3 shadow-elevation-sm">
        <span className="flex text-accent-blue">
          <ArrowUpCircle size={16} aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 truncate text-control text-foreground">
          Floqix {SettingsSimulation.LATEST} is available.
        </p>
        <span className="shrink-0 text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2">
          What's new
        </span>
        <span className={DIALOG_BUTTONS_SMALL.primary}>Update</span>
        <IconButton label="Close" tooltip="Don't show this update again" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
