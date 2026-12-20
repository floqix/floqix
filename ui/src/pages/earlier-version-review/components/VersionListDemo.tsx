import { useState } from 'react';
import type { DemoRelease } from '../lib/DemoRelease';
import { DemoReleases } from '../lib/demoReleases';
import { GoBackSimulation } from '../lib/goBackSimulation';
import { DemoBar } from './DemoBar';
import { DemoUpdatesTab } from './DemoUpdatesTab';
import { GoBackDialog } from './GoBackDialog';
import { MiniChat } from './MiniChat';
import { MiniSettings } from './MiniSettings';
import { MiniWindow, type MiniPage } from './MiniWindow';
import { ReleaseNotesDialog } from './ReleaseNotesDialog';
import { VersionList } from './VersionList';

// Option B: every version since 1.2.0, listed under Settings' Updates card with what's
// new in each (VersionList), to go back to any of them through the popup every option
// shares (GoBackDialog), or forward again with Update.
export function VersionListDemo() {
  const app = GoBackSimulation.useGoBackSimulation(GoBackSimulation.UPDATED);
  const [page, setPage] = useState<MiniPage>('settings');
  const [notes, setNotes] = useState<DemoRelease>(DemoReleases.BROKEN);
  const [notesOpen, setNotesOpen] = useState(false);
  const [target, setTarget] = useState<DemoRelease>(DemoReleases.BEFORE);
  const [asking, setAsking] = useState(false);
  const running = app.running();

  function showNotes(release: DemoRelease) {
    setNotes(release);
    setNotesOpen(true);
  }

  function askToGoBack(release: DemoRelease) {
    setTarget(release);
    setAsking(true);
  }

  function askToGoBackFromNotes() {
    askToGoBack(notes);
  }

  // The Updates card's own Go back, which shows only for a version withdrawn on GitHub,
  // as none is here.
  function askToGoBackToLatest() {
    askToGoBack(DemoReleases.find(app.latest()));
  }

  function goBack() {
    app.goBack(target.version);
  }

  function startOver() {
    setPage('settings');
    setNotesOpen(false);
    setAsking(false);
    app.startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Go back to 1.3.0 or 1.2.0, then Update to come forward again. What's new shows what's in each."
        onStartOver={startOver}
      />
      <MiniWindow
        tall
        page={page}
        onOpenPage={setPage}
        switchMessage={app.switchMessage()}
        chat={<MiniChat />}
        settings={
          <MiniSettings>
            <DemoUpdatesTab app={app} onGoBack={askToGoBackToLatest}>
              <VersionList app={app} onNotes={showNotes} onGoBack={askToGoBack} />
            </DemoUpdatesTab>
          </MiniSettings>
        }
      />
      <ReleaseNotesDialog
        open={notesOpen}
        onOpenChange={setNotesOpen}
        title={`What's in Floqix ${notes.version}`}
        description={`It came out on ${DemoReleases.cameOut(notes)}.`}
        release={notes}
        closeLabel="Close"
        actionLabel={DemoReleases.isNewer(running, notes.version) ? 'Go back' : undefined}
        onAction={askToGoBackFromNotes}
      />
      <GoBackDialog open={asking} onOpenChange={setAsking} from={running} to={target} onGoBack={goBack} />
    </div>
  );
}
