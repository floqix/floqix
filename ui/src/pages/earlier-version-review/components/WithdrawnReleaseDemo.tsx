import { useState, type ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoReleases } from '../lib/demoReleases';
import { DemoStyles } from '../lib/demoStyles';
import { GoBackSimulation } from '../lib/goBackSimulation';
import { DemoBanner } from './DemoBanner';
import { DemoBar } from './DemoBar';
import { DemoUpdatesTab } from './DemoUpdatesTab';
import { GoBackDialog } from './GoBackDialog';
import { MiniChat } from './MiniChat';
import { MiniSettings } from './MiniSettings';
import { MiniWindow, type MiniPage } from './MiniWindow';
import { ReleaseNotesDialog } from './ReleaseNotesDialog';

// Option C: when GitHub's latest release is older than the version the app runs, as once
// 1.4.0's maintainers have marked it a pre-release, making 1.3.0 the latest again, the
// banner says the version running has a problem, where today it would offer 1.3.0 as an
// update. What's wrong and
// Go back both open the popup every option shares (GoBackDialog), with what 1.4.0's
// notes say went wrong, and the banner's ✕ keeps 1.4.0. Settings' Updates tab says the
// same. Once you've gone back, publishing the fix brings the usual banner back.
export function WithdrawnReleaseDemo() {
  const app = GoBackSimulation.useGoBackSimulation(GoBackSimulation.WITHDRAWN);
  const [page, setPage] = useState<MiniPage>('chat');
  const [asking, setAsking] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [kept, setKept] = useState(false);
  const [closedFix, setClosedFix] = useState(false);
  const running = app.running();
  const latest = app.latest();
  const fixOut = latest === DemoReleases.FIX.version;

  function handleAsk() {
    setAsking(true);
  }

  function handleKeep() {
    setKept(true);
  }

  function handleOpenNotes() {
    setNotesOpen(true);
  }

  function handleUpdate() {
    app.update();
  }

  function handleCloseFix() {
    setClosedFix(true);
  }

  function handlePublishFix() {
    app.publish(DemoReleases.FIX.version);
  }

  function goBack() {
    app.goBack(latest);
  }

  function update() {
    app.update();
  }

  function startOver() {
    setPage('chat');
    setAsking(false);
    setNotesOpen(false);
    setKept(false);
    setClosedFix(false);
    app.startOver();
  }

  let banner: ReactNode;
  if (app.isWithdrawn() && !kept) {
    banner = (
      <DemoBanner problem message={`Floqix ${running} has a problem.`} dismissTooltip={`Keep ${running}`} onDismiss={handleKeep}>
        <button type="button" onClick={handleAsk} className={DemoStyles.LINK}>
          What's wrong
        </button>
        <button type="button" onClick={handleAsk} className={DIALOG_BUTTONS_SMALL.primary}>
          Go back to {latest}
        </button>
      </DemoBanner>
    );
  } else if (app.hasUpdate() && !app.hasSkippedLatest() && !closedFix) {
    banner = (
      <DemoBanner message={`Floqix ${latest} is available.`} dismissTooltip="Don't show this update again" onDismiss={handleCloseFix}>
        <button type="button" onClick={handleOpenNotes} className={DemoStyles.LINK}>
          What's new
        </button>
        <button type="button" onClick={handleUpdate} className={DIALOG_BUTTONS_SMALL.primary}>
          Update
        </button>
      </DemoBanner>
    );
  }

  const reason = (
    <div className="flex flex-col gap-1">
      <p className="text-small font-medium text-foreground">What's wrong in {running}</p>
      <p className="text-control text-foreground">{DemoReleases.PROBLEM}</p>
      <p className="text-small text-muted-foreground">From {running}'s notes on GitHub.</p>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="As if you'd marked 1.4.0 a pre-release on GitHub, making 1.3.0 the latest again. Go back, then publish the fix to see the banner offer it."
        onStartOver={startOver}
      >
        {!fixOut && (
          <button type="button" onClick={handlePublishFix} className={DIALOG_BUTTONS_SMALL.secondary}>
            Publish 1.4.1
          </button>
        )}
      </DemoBar>
      <MiniWindow
        page={page}
        onOpenPage={setPage}
        banner={banner}
        switchMessage={app.switchMessage()}
        chat={<MiniChat />}
        settings={
          <MiniSettings>
            <DemoUpdatesTab app={app} onGoBack={handleAsk} />
          </MiniSettings>
        }
      />
      {app.isWithdrawn() && (
        <GoBackDialog
          open={asking}
          onOpenChange={setAsking}
          from={running}
          to={DemoReleases.find(latest)}
          reason={reason}
          keepLabel={`Keep ${running}`}
          onGoBack={goBack}
        />
      )}
      {fixOut && (
        <ReleaseNotesDialog
          open={notesOpen}
          onOpenChange={setNotesOpen}
          title={`Floqix ${latest} is available`}
          description={`You have ${running}. This version came out on ${DemoReleases.cameOut(DemoReleases.FIX)}.`}
          release={DemoReleases.FIX}
          closeLabel="Later"
          actionLabel="Update"
          onAction={update}
        />
      )}
    </div>
  );
}
