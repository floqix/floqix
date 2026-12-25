import { useState } from 'react';
import { ArrowUpCircle } from '@mynaui/icons-react';
import { Banner } from '@/components/common/Banner';
import { UpdateButton } from '@/components/UpdateButton';
import { AppUpdates } from '@/lib/app-updates/appUpdates';
import { DismissedUpdate } from '@/lib/dismissedUpdate';
import { WhatsNewDialog } from './components/WhatsNewDialog';

// The banner at the top of the centre panel that offers another version of the app: the
// latest, once the main process finds on GitHub that it isn't the one running, whether
// newer or older (see AppUpdates), or the version on its way to being installed, which you
// chose with Update or Go back. "Floqix 1.2.0 is available.", then What's new, which
// opens what changed (WhatsNewDialog), Update (UpdateButton), and a ✕. Where this copy
// installs a version itself, Update downloads it, saying how much has come, and once it's
// ready the banner says "Floqix 1.2.0 is ready to install." over Restart to update; when
// the download fails, it says so over Try again. Elsewhere Update opens the release on
// GitHub, to download it there. As the user asked, the ✕ hides the banner, even after the
// app restarts, until a version newer than the one you closed it on is out
// (DismissedUpdate), and drops the version on its way, if any. Settings' Updates tab
// still shows the one you closed (see UpdatesTab).
//
// Its look, the user's pick in a design review, is Banner's: an arrow up in a circle in
// the accent blue, the words, What's new as a link, Update as a dialog's smaller main
// button, and a ✕ whose tooltip says it hides this update.
export function UpdateBanner() {
  const updates = AppUpdates.useAppUpdates();
  const status = updates.status();
  const [dismissed, setDismissed] = useState(DismissedUpdate.version);
  const [notesOpen, setNotesOpen] = useState(false);

  const install = status?.install ?? null;
  const found = status?.found ?? null;
  const offered = install ? install.release : found && !DismissedUpdate.hides(found.version, dismissed) ? found : null;
  if (!status || !offered) return null;
  const { version } = offered;

  function handleOpenNotes() {
    setNotesOpen(true);
  }

  function handleDismiss() {
    DismissedUpdate.remember(version);
    setDismissed(DismissedUpdate.version());
    if (install) void updates.cancel();
  }

  return (
    <>
      <Banner
        icon={<ArrowUpCircle size={16} aria-hidden="true" />}
        tone="news"
        actions={
          <>
            <button
              type="button"
              onClick={handleOpenNotes}
              className="shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              What's new
            </button>
            <UpdateButton release={offered} label="Update" size="small" emphasis="primary" />
          </>
        }
        closeTooltip="Don't show this update again"
        onClose={handleDismiss}
      >
        {install?.state === 'ready' ? (
          <>Floqix {version} is ready to install.</>
        ) : install?.state === 'failed' ? (
          <>Couldn't download Floqix {version}.</>
        ) : (
          <>Floqix {version} is available.</>
        )}
      </Banner>
      <WhatsNewDialog open={notesOpen} onOpenChange={setNotesOpen} release={offered} running={status.runningVersion} />
    </>
  );
}
