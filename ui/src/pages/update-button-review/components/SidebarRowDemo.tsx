import { useState } from 'react';
import { ArrowUpCircle, Refresh } from '@mynaui/icons-react';
import { UpdateSimulation, type UpdateStage } from '../lib/updateSimulation';
import { DemoBar } from './DemoBar';
import { MiniWindow } from './MiniWindow';
import { ProgressLine } from './ProgressLine';
import { WhatsNewDialog } from './WhatsNewDialog';

// Option A: a row of its own at the sidebar's foot, over Skills, only while there's an
// update to get.
export function SidebarRowDemo() {
  const update = UpdateSimulation.useUpdateSimulation();
  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click the row over Skills to see what's new, then Update. Once it has downloaded, the same row restarts the app."
        onStartOver={update.startOver}
      />
      <MiniWindow
        restarting={update.stage === 'restarting'}
        overSkills={
          <UpdateRow
            stage={update.stage}
            progress={update.progress}
            onOpenNotes={() => setNotesOpen(true)}
            onRestart={update.restart}
          />
        }
      />
      <WhatsNewDialog open={notesOpen} onOpenChange={setNotesOpen} onUpdate={update.download} />
    </div>
  );
}

// The row, while there's an update (stage): "Update available", with the new version at
// its end, which opens what's new (onOpenNotes); then "Downloading update", with how far
// it's got (progress) at its end and a line under it that fills, taking no clicks; then
// "Restart to update", which restarts the app (onRestart). Otherwise there's no row.
//
// It's drawn as the Skills and Performance rows under it are, a 32px row of 14px medium
// text, 10px in, tinted 4% as you point at it, but its text is near-black and starts
// with a 14px icon in the accent blue, an arrow up in a circle and then a refresh, so it
// stands out from them without a fill. It fades in as it comes.
interface UpdateRowProps {
  stage: UpdateStage;
  progress: number;
  onOpenNotes: () => void;
  onRestart: () => void;
}

function UpdateRow({ stage, progress, onOpenNotes, onRestart }: UpdateRowProps) {
  if (stage !== 'available' && stage !== 'downloading' && stage !== 'ready') return null;
  const downloading = stage === 'downloading';

  function handleClick() {
    if (stage === 'available') onOpenNotes();
    if (stage === 'ready') onRestart();
  }

  return (
    <button
      type="button"
      disabled={downloading}
      onClick={handleClick}
      className={[
        'relative mx-2 mb-0.5 flex h-8 shrink-0 animate-in items-center gap-2 rounded-lg px-2.5 text-left text-label font-medium text-foreground outline-none duration-200 fade-in-0',
        downloading
          ? 'cursor-default'
          : 'cursor-pointer focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="flex text-accent-blue">
        {stage === 'ready' ? <Refresh size={14} aria-hidden="true" /> : <ArrowUpCircle size={14} aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1 truncate">
        {stage === 'available' ? 'Update available' : downloading ? 'Downloading update' : 'Restart to update'}
      </span>
      <span className="text-small font-normal text-muted-foreground tabular-nums">
        {downloading ? `${Math.floor(progress)}%` : UpdateSimulation.LATEST}
      </span>
      {downloading && (
        <span className="absolute inset-x-2.5 bottom-0.5">
          <ProgressLine progress={progress} />
        </span>
      )}
    </button>
  );
}
