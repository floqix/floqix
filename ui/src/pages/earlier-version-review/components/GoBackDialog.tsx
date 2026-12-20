import { useState, type ReactNode } from 'react';
import { Download, EyeOff, Folder } from '@mynaui/icons-react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { DemoRelease } from '../lib/DemoRelease';
import { DemoReleases } from '../lib/demoReleases';
import { DemoStyles } from '../lib/demoStyles';

// The popup every option goes back through, open while open is set: "Go back to Floqix
// 1.3.0?", with the version you have (from) and the day the one you'd go back to (to)
// came out under it. Then why the app offers it, when it does (reason), such as what's
// wrong in the version you have; what going back does: the app downloads the version and
// restarts with it, which stops the chats at work, your sessions and projects stay, and
// it won't offer the version you left until a newer one is out; and a link to tell the
// maintainers what went wrong, which would open a new issue on GitHub with the version
// and your system filled in, and here only says so. Go back calls onGoBack and closes it;
// the other button (keepLabel, Cancel unless given), the ✕ and Escape close it through
// onOpenChange(false).
//
// Its look is the app's popup (Dialog) at its narrower size, with its buttons at the
// foot as What's new has them, Go back the main one: the reason on the quiet grey with
// 8px corners, then what going back does as three lines of 13px near-black, each after a
// 14px icon in grey, and the link in 13px.
interface GoBackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  from: string;
  to: DemoRelease;
  reason?: ReactNode;
  keepLabel?: string;
  onGoBack: () => void;
}

export function GoBackDialog({ open, onOpenChange, from, to, reason, keepLabel = 'Cancel', onGoBack }: GoBackDialogProps) {
  const [reported, setReported] = useState(false);

  function handleOpenChange(next: boolean) {
    if (!next) setReported(false);
    onOpenChange(next);
  }

  function handleReport() {
    setReported(true);
  }

  function handleGoBack() {
    handleOpenChange(false);
    onGoBack();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={`Go back to Floqix ${to.version}?`}
      description={`You have ${from}. ${to.version} came out on ${DemoReleases.cameOut(to)}.`}
    >
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {reason && <div className="rounded-lg bg-secondary px-3.5 py-2.5">{reason}</div>}
        <ul className="flex flex-col gap-2">
          <OutcomeLine icon={<Download size={14} aria-hidden="true" />}>
            Floqix downloads {to.version}, then restarts with it. Chats at work stop as it does.
          </OutcomeLine>
          <OutcomeLine icon={<Folder size={14} aria-hidden="true" />}>Your sessions and projects stay as they are.</OutcomeLine>
          <OutcomeLine icon={<EyeOff size={14} aria-hidden="true" />}>
            It won't offer {from} again, only a newer version once it's out.
          </OutcomeLine>
        </ul>
        {reported ? (
          <p className="text-control text-muted-foreground">
            Here this would open a new issue on GitHub, with {from} and your system filled in.
          </p>
        ) : (
          <button type="button" onClick={handleReport} className={`self-start ${DemoStyles.LINK}`}>
            Tell us what went wrong in {from}
          </button>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            {keepLabel}
          </button>
        </DialogClose>
        <button type="button" onClick={handleGoBack} className={DIALOG_BUTTONS.primary}>
          Go back
        </button>
      </div>
    </Dialog>
  );
}

// One thing going back does (children), after its icon in grey (icon), in 13px
// near-black.
interface OutcomeLineProps {
  icon: ReactNode;
  children: ReactNode;
}

function OutcomeLine({ icon, children }: OutcomeLineProps) {
  return (
    <li className="flex items-start gap-2.5 text-control text-foreground">
      <span className="flex h-5 shrink-0 items-center text-muted-foreground">{icon}</span>
      <span>{children}</span>
    </li>
  );
}
