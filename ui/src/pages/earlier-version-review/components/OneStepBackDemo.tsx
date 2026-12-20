import { useState } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoReleases } from '../lib/demoReleases';
import { GoBackSimulation } from '../lib/goBackSimulation';
import { DemoBar } from './DemoBar';
import { DemoUpdatesTab } from './DemoUpdatesTab';
import { GoBackDialog } from './GoBackDialog';
import { MiniChat } from './MiniChat';
import { MiniSettings } from './MiniSettings';
import { MiniWindow, type MiniPage } from './MiniWindow';
import { UpdateRow } from './UpdateRow';

// Option A: a row at the foot of Settings' Updates card that goes back to the version
// you had before the one running, one step, through the popup every option shares
// (GoBackDialog). Once you've gone back, the card offers the version you left with a
// quieter Update, which the banner no longer offers.
export function OneStepBackDemo() {
  const app = GoBackSimulation.useGoBackSimulation(GoBackSimulation.UPDATED);
  const [page, setPage] = useState<MiniPage>('settings');
  const [asking, setAsking] = useState(false);
  const running = app.running();
  const before = app.before();

  function handleAsk() {
    setAsking(true);
  }

  function goBack() {
    if (before) app.goBack(before);
  }

  function startOver() {
    setPage('settings');
    setAsking(false);
    app.startOver();
  }

  const goBackRow = before ? (
    <UpdateRow
      divided
      label={`Go back to Floqix ${before}`}
      detail={`If ${running} has a problem, go back to the version you had before it.`}
      action={
        <button type="button" onClick={handleAsk} className={DIALOG_BUTTONS_SMALL.secondary}>
          Go back
        </button>
      }
    />
  ) : undefined;

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Go back asks first, then the pretend app restarts on 1.3.0. Its Updates tab still offers 1.4.0, with a quieter Update, but the banner doesn't."
        onStartOver={startOver}
      />
      <MiniWindow
        page={page}
        onOpenPage={setPage}
        switchMessage={app.switchMessage()}
        chat={<MiniChat />}
        settings={
          <MiniSettings>
            <DemoUpdatesTab app={app} onGoBack={handleAsk} goBackRow={goBackRow} />
          </MiniSettings>
        }
      />
      {before && (
        <GoBackDialog open={asking} onOpenChange={setAsking} from={running} to={DemoReleases.find(before)} onGoBack={goBack} />
      )}
    </div>
  );
}
