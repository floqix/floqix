import type { ReactNode } from 'react';
import { CheckCircle, DangerTriangle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoReleases } from '../lib/demoReleases';
import type { GoBackSimulation } from '../lib/goBackSimulation';
import { UpdateRow } from './UpdateRow';

// Settings' Updates tab for a demo's pretend app (app), drawn as UpdatesTab draws it:
// "Updates" with what the app does under it, then a card of rows. The first says what
// the app knows: that the version it runs has a problem, once its maintainers have made
// an earlier release GitHub's latest again, with Go back (onGoBack); that a newer version
// is out, with Update, quieter and saying so when you went back from it; or that it's up
// to date. Then Check for updates, which pretends to look, and the demo's own row, when
// it has one (goBackRow). Anything the demo adds under the card (children), such as a
// list of versions, comes last.
interface DemoUpdatesTabProps {
  app: GoBackSimulation;
  onGoBack: () => void;
  goBackRow?: ReactNode;
  children?: ReactNode;
}

export function DemoUpdatesTab({ app, onGoBack, goBackRow, children }: DemoUpdatesTabProps) {
  const running = app.running();
  const latest = app.latest();
  const checking = app.isChecking();

  function handleGoBack() {
    onGoBack();
  }

  function handleUpdate() {
    app.update();
  }

  function handleCheck() {
    app.check();
  }

  let status: ReactNode;
  if (app.isWithdrawn()) {
    status = (
      <UpdateRow
        label={
          <span className="flex items-center gap-1.5">
            <span className="flex text-warning">
              <DangerTriangle size={14} aria-hidden="true" />
            </span>
            Floqix {running} has a problem
          </span>
        }
        detail={`${latest} is the latest version again. Go back to it until a fix is out.`}
        action={
          <button type="button" onClick={handleGoBack} className={DIALOG_BUTTONS_SMALL.primary}>
            Go back
          </button>
        }
      />
    );
  } else if (app.hasUpdate()) {
    const skipped = app.hasSkippedLatest();
    status = (
      <UpdateRow
        label={`Floqix ${latest} is available`}
        detail={
          skipped
            ? `You went back from it to ${running}. The banner will offer the next version once it's out.`
            : `You have ${running}. This version came out on ${DemoReleases.cameOut(DemoReleases.find(latest))}.`
        }
        action={
          <button type="button" onClick={handleUpdate} className={skipped ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS_SMALL.primary}>
            Update
          </button>
        }
      />
    );
  } else {
    status = (
      <UpdateRow
        label={
          <span className="flex items-center gap-1.5">
            <span className="flex text-success">
              <CheckCircle size={14} aria-hidden="true" />
            </span>
            Floqix {running} is up to date
          </span>
        }
        detail="You have the latest version."
      />
    );
  }

  return (
    <section aria-label="Updates" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-label font-medium text-foreground">Updates</h2>
        <p className="text-control text-pretty text-muted-foreground">
          Floqix looks on GitHub for a newer version a little after it starts, and every four hours after.
        </p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
        {status}
        <UpdateRow
          divided
          label="Check for updates"
          detail={checking ? 'Checking for updates…' : 'Last checked at 9:41 AM.'}
          action={
            <button type="button" disabled={checking} onClick={handleCheck} className={DIALOG_BUTTONS_SMALL.secondary}>
              {checking ? 'Checking' : 'Check now'}
            </button>
          }
        />
        {goBackRow}
      </div>
      {children}
    </section>
  );
}
