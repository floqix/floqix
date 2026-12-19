import { useState } from 'react';
import { ArrowUpCircle, CheckCircle, Refresh } from '@mynaui/icons-react';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/StatusMark';
import { UpdateSimulation, type UpdateStage } from '../lib/updateSimulation';
import { DemoBar } from './DemoBar';
import { MiniWindow } from './MiniWindow';
import { ProgressLine } from './ProgressLine';
import { WhatsNewDialog } from './WhatsNewDialog';

// Option D: the app's version, always at the very foot of the sidebar, which becomes the
// update button while there's an update, and checks for one when you click it otherwise.
export function VersionLabelDemo() {
  const update = UpdateSimulation.useUpdateSimulation();
  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Update to 1.2.0 at the sidebar's foot. After the restart, click the version to check for updates by hand."
        onStartOver={update.startOver}
      />
      <MiniWindow
        restarting={update.stage === 'restarting'}
        underPerformance={
          <VersionLabel
            stage={update.stage}
            progress={update.progress}
            version={update.version}
            upToDate={update.upToDate}
            onOpenNotes={() => setNotesOpen(true)}
            onRestart={update.restart}
            onCheck={update.check}
          />
        }
      />
      <WhatsNewDialog open={notesOpen} onOpenChange={setNotesOpen} onUpdate={update.download} />
    </div>
  );
}

// The label, whatever the update's stage (stage): the version the app runs (version),
// in light grey, which checks for a newer one when clicked (onCheck), with "Checking for
// updates" while it does and, for a moment after a check that found nothing (upToDate),
// that it's up to date with a green check. While there's an update: "Update to 1.2.0" in
// the link's blue, which opens what's new (onOpenNotes); then how far its download has
// got (progress), with a line under it that fills, taking no clicks; then "Restart to
// update", which restarts the app (onRestart).
//
// Its look: a 28px row of 12px text under the Performance row, 10px in as the rows over
// it are, with a 12px icon or mark before the words while there's something to say,
// tinted 4% as you point at it.
interface VersionLabelProps {
  stage: UpdateStage;
  progress: number;
  version: string;
  upToDate: boolean;
  onOpenNotes: () => void;
  onRestart: () => void;
  onCheck: () => void;
}

function VersionLabel({ stage, progress, version, upToDate, onOpenNotes, onRestart, onCheck }: VersionLabelProps) {
  const busy = stage === 'downloading' || stage === 'checking' || stage === 'restarting';
  const offersUpdate = stage === 'available' || stage === 'ready';

  function handleClick() {
    if (stage === 'available') onOpenNotes();
    if (stage === 'ready') onRestart();
    if (stage === 'current') onCheck();
  }

  return (
    <button
      type="button"
      disabled={busy}
      title={stage === 'current' ? 'Check for updates' : undefined}
      onClick={handleClick}
      className={[
        'relative mx-2 mb-2 -mt-1 flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-left text-small outline-none',
        offersUpdate ? 'font-medium text-link' : 'text-passive',
        busy
          ? 'cursor-default'
          : 'cursor-pointer focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      {stage === 'available' && <ArrowUpCircle size={12} aria-hidden="true" />}
      {stage === 'ready' && <Refresh size={12} aria-hidden="true" />}
      {stage === 'checking' && <StatusMark working />}
      {stage === 'current' && upToDate && (
        <span className="flex text-success">
          <CheckCircle size={12} aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1 truncate tabular-nums">
        {stage === 'available' && `Update to ${UpdateSimulation.LATEST}`}
        {stage === 'downloading' && `Downloading ${UpdateSimulation.LATEST}… ${Math.floor(progress)}%`}
        {stage === 'ready' && 'Restart to update'}
        {stage === 'restarting' && 'Restarting'}
        {stage === 'checking' && 'Checking for updates'}
        {stage === 'current' && (upToDate ? `Floqix ${version} is up to date` : `Floqix ${version}`)}
      </span>
      {stage === 'downloading' && (
        <span className="absolute inset-x-2.5 bottom-0.5">
          <ProgressLine progress={progress} />
        </span>
      )}
    </button>
  );
}
