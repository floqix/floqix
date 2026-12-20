import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoRelease } from '../lib/DemoRelease';
import { DemoReleases } from '../lib/demoReleases';
import { DemoStyles } from '../lib/demoStyles';
import type { GoBackSimulation } from '../lib/goBackSimulation';
import { UpdateRow } from './UpdateRow';

// Option B's list, under the Updates tab's card: "All versions", then a card with a row
// for each release from 1.2.0 to GitHub's latest, newest first, each with its version,
// the day it came out and What's new (onNotes). The one the pretend app (app) runs says
// it's yours, the one you went back from that it's skipped; each older one has Go back
// (onGoBack), and each newer one Update, which updates to it. A line under the card says
// why the versions before 1.2.0 aren't listed, with a link to every release on GitHub.
//
// Its look is the Updates tab's: the heading in 14px medium over 13px grey, and the card
// of rows, with the line under it in 12px grey.
interface VersionListProps {
  app: GoBackSimulation;
  onNotes: (release: DemoRelease) => void;
  onGoBack: (release: DemoRelease) => void;
}

export function VersionList({ app, onNotes, onGoBack }: VersionListProps) {
  const running = app.running();
  const released = DemoReleases.ALL.filter((release) => !DemoReleases.isNewer(release.version, app.latest()));

  function updateTo(version: string) {
    app.update(version);
  }

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-label font-medium text-foreground">All versions</h2>
        <p className="text-control text-pretty text-muted-foreground">
          If this version has a problem, go back to an earlier one until a fix is out.
        </p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
        {released.map((release, index) => (
          <VersionRow
            key={release.version}
            release={release}
            divided={index > 0}
            mine={release.version === running}
            skipped={app.isSkipped(release.version)}
            older={DemoReleases.isNewer(running, release.version)}
            onNotes={onNotes}
            onGoBack={onGoBack}
            onUpdate={updateTo}
          />
        ))}
      </div>
      <p className="px-4 text-small text-pretty text-muted-foreground">
        Versions before 1.2.0 were called Agentic IDE and keep their sessions elsewhere, so they aren't listed.{' '}
        <a href="https://github.com/floqix/floqix/releases" className={DemoStyles.LINK}>
          Every version on GitHub
        </a>
      </p>
    </div>
  );
}

// One release's row (release): its version, with "You have this" while the app runs it
// (mine) or "Skipped" once you went back from it (skipped), the day it came out and What's
// new (onNotes), and Go back to it when it's older than the one running (older,
// onGoBack), or Update to it when it's newer (onUpdate).
interface VersionRowProps {
  release: DemoRelease;
  divided: boolean;
  mine: boolean;
  skipped: boolean;
  older: boolean;
  onNotes: (release: DemoRelease) => void;
  onGoBack: (release: DemoRelease) => void;
  onUpdate: (version: string) => void;
}

function VersionRow({ release, divided, mine, skipped, older, onNotes, onGoBack, onUpdate }: VersionRowProps) {
  function handleNotes() {
    onNotes(release);
  }

  function handleGoBack() {
    onGoBack(release);
  }

  function handleUpdate() {
    onUpdate(release.version);
  }

  const mark = mine ? 'You have this' : skipped ? 'Skipped' : null;

  return (
    <UpdateRow
      divided={divided}
      label={
        <span className="flex items-baseline gap-2">
          Floqix {release.version}
          {mark && <span className="text-small text-muted-foreground">{mark}</span>}
        </span>
      }
      detail={
        <span className="flex flex-wrap items-baseline gap-x-2">
          Came out on {DemoReleases.cameOut(release)}.
          <button type="button" onClick={handleNotes} className={DemoStyles.LINK}>
            What's new
          </button>
        </span>
      }
      action={
        mine ? undefined : older ? (
          <button type="button" onClick={handleGoBack} className={DIALOG_BUTTONS_SMALL.secondary}>
            Go back
          </button>
        ) : (
          <button type="button" onClick={handleUpdate} className={DIALOG_BUTTONS_SMALL.secondary}>
            Update
          </button>
        )
      }
    />
  );
}
