import { useState } from 'react';
import type { AppRelease } from '@/lib/bridge';
import { DismissedUpdate } from '@/lib/dismissedUpdate';
import { VersionNumbers } from '@/lib/versionNumbers';
import { GoBackDialog } from './components/GoBackDialog';
import { ReleaseNotesDialog } from './components/ReleaseNotesDialog';
import { VersionRow } from './components/VersionRow';

// The dialog open over the list: what's in a release, or the question before going back
// to one.
type OpenDialog = 'notes' | 'go-back' | null;

// The Updates tab's list of recent versions (releases), newest first, to go back to an
// earlier one when a newer one has a problem: as the user asked, GitHub's latest release
// and the releases before it from the last two weeks, or the two before it, whichever
// are more (see RecentReleases). Each row has its version, the day it was released and
// What's new, which opens what it changed (ReleaseNotesDialog). The one the app runs
// (running) says so, and the one the update banner stays closed for says Skipped. Each
// one older than the one running has Go back, which asks first (GoBackDialog), then
// installs it in place of the one running where this copy can, or opens its release on
// GitHub to download the installer there, and has the banner stay closed for the version
// you left until a newer one is out (DismissedUpdate). Each one newer has Update, as the
// card's Update does (UpdateButton). The row of the version on its way to being installed
// (installing), if any, says how far that has come in Go back's place, as the card's
// Update does. Under the list, a link to every release on GitHub.
//
// Its look is the Updates tab's: "Recent versions" in 14px medium with what it's for in
// 13px grey under it, then white rows on a card with 6px corners and a hairline between
// rows (VersionRow), and the line about older versions in 12px grey under the card, its
// link in the link blue.
interface RecentVersionsProps {
  releases: AppRelease[];
  running: string;
  installing: string | null;
}

export function RecentVersions({ releases, running, installing }: RecentVersionsProps) {
  const [skipped, setSkipped] = useState(DismissedUpdate.version);
  const [picked, setPicked] = useState<AppRelease | null>(null);
  const [open, setOpen] = useState<OpenDialog>(null);

  function showNotes(release: AppRelease) {
    setPicked(release);
    setOpen('notes');
  }

  function askToGoBack(release: AppRelease) {
    setPicked(release);
    setOpen('go-back');
  }

  function askToGoBackFromNotes() {
    setOpen('go-back');
  }

  function closeIfClosing(next: boolean) {
    if (!next) setOpen(null);
  }

  function skipRunning() {
    DismissedUpdate.remember(running);
    setSkipped(DismissedUpdate.version());
  }

  return (
    <section aria-label="Recent versions" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-label font-medium text-foreground">Recent versions</h2>
        <p className="text-control text-pretty text-muted-foreground">
          If a new version has a problem, go back to an earlier one until a fix is out.
        </p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
        {releases.map((release, index) => (
          <VersionRow
            key={release.version}
            release={release}
            divided={index > 0}
            mine={VersionNumbers.isSame(release.version, running)}
            skipped={skipped !== null && VersionNumbers.isSame(release.version, skipped)}
            older={VersionNumbers.isNewer(running, release.version)}
            installing={installing !== null && VersionNumbers.isSame(release.version, installing)}
            onNotes={showNotes}
            onGoBack={askToGoBack}
          />
        ))}
      </div>
      <p className="px-4 text-small text-pretty text-muted-foreground">
        Older versions are on{' '}
        <a
          href="https://github.com/floqix/floqix/releases"
          className="cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          GitHub
        </a>
        .
      </p>
      {picked && (
        <>
          <ReleaseNotesDialog
            open={open === 'notes'}
            onOpenChange={closeIfClosing}
            release={picked}
            mine={VersionNumbers.isSame(picked.version, running)}
            older={VersionNumbers.isNewer(running, picked.version)}
            installing={installing !== null && VersionNumbers.isSame(picked.version, installing)}
            onGoBack={askToGoBackFromNotes}
          />
          <GoBackDialog
            open={open === 'go-back'}
            onOpenChange={closeIfClosing}
            release={picked}
            running={running}
            onGoBack={skipRunning}
          />
        </>
      )}
    </section>
  );
}
