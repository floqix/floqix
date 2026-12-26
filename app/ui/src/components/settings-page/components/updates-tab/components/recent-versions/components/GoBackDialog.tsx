import type { ReactNode } from 'react';
import { Download, EyeOff, Folder } from '@mynaui/icons-react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { UpdateButton } from '@/components/UpdateButton';
import { AppUpdates } from '@/lib/app-updates/appUpdates';
import type { AppRelease } from '@/lib/bridge';
import { EarlyDevelopment } from '@/lib/early-development/earlyDevelopment';

// Asks before going back from the version running (running) to an earlier one (release),
// open while open is set: "Go back to Floqix 1.3.0?", with the version you have and the
// day the earlier one was released under it. Then what going back does: Go back
// (UpdateButton) downloads the earlier version, which Restart to update then puts in
// place of the one you have, where this copy installs a version itself (see AppUpdates),
// or else opens its release on GitHub, to download its installer there, which puts it in
// place as it installs; your sessions and projects stay, as installing leaves the app's
// data alone; and the update banner won't offer the version you left again, only a newer
// one. Under that, Report a problem in the version you left, which opens a new issue on
// GitHub with the version and operating system filled in, as the Updates tab's Report a
// problem does (see EarlyDevelopment), once the main process has given the link. Go back
// also calls onGoBack and closes it; Cancel, the ✕ and Escape close it through
// onOpenChange(false).
//
// Its look is the app's dialog (Dialog) at its narrower size, with its buttons at the
// foot as What's new has them, Go back the main one: what going back does as three lines
// of 13px near-black, each after a 14px grey icon, and the link in 13px.
interface GoBackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  release: AppRelease;
  running: string;
  onGoBack: () => void;
}

export function GoBackDialog({ open, onOpenChange, release, running, onGoBack }: GoBackDialogProps) {
  const { version } = release;
  const published = new Date(release.publishedAt);
  const description = Number.isNaN(published.getTime())
    ? `You have ${running}.`
    : `You have ${running}. ${version} was released on ${published.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}.`;
  const newIssueLink = EarlyDevelopment.useNewIssueLink();
  const inPlace = AppUpdates.useAppUpdates().installsInPlace(release);

  function handleGoBack() {
    onGoBack();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={`Go back to Floqix ${version}?`} description={description}>
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ul className="flex flex-col gap-2">
          <OutcomeLine icon={<Download size={14} aria-hidden="true" />}>
            {inPlace ? (
              <>
                This downloads {version}. Restart to update then puts it in place of {running}.
              </>
            ) : (
              <>
                This opens {version} on GitHub, to download its installer. Installing it puts {version} in place of {running}.
              </>
            )}
          </OutcomeLine>
          <OutcomeLine icon={<Folder size={14} aria-hidden="true" />}>Your sessions and projects stay as they are.</OutcomeLine>
          <OutcomeLine icon={<EyeOff size={14} aria-hidden="true" />}>
            The update banner won't offer {running} again, only a newer version once it's out.
          </OutcomeLine>
        </ul>
        {newIssueLink && (
          <a
            href={newIssueLink}
            className="self-start rounded-sm text-control text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Report a problem in {running}
          </a>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
        </DialogClose>
        <UpdateButton release={release} label="Go back" size="regular" emphasis="primary" onChosen={handleGoBack} />
      </div>
    </Dialog>
  );
}

// One thing going back does (children), after its icon (icon), in 13px near-black, the
// icon in grey.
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
