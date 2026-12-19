import { useState } from 'react';
import { ArrowUpCircle, Refresh, X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { UpdateSimulation, type UpdateStage } from '../lib/updateSimulation';
import { DemoBar } from './DemoBar';
import { MiniWindow } from './MiniWindow';
import { ProgressLine } from './ProgressLine';
import { WhatsNewDialog } from './WhatsNewDialog';

// Option C: a banner over the chat, with its own buttons, until you update or close it.
export function BannerDemo() {
  const update = UpdateSimulation.useUpdateSimulation();
  const [notesOpen, setNotesOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  function startOver() {
    setDismissed(false);
    update.startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Update starts the download from the banner itself, and What's new opens the notes first. The ✕ hides the banner until the app next starts."
        onStartOver={startOver}
      />
      <MiniWindow
        restarting={update.stage === 'restarting'}
        overChat={
          dismissed ? undefined : (
            <UpdateBanner
              stage={update.stage}
              progress={update.progress}
              onOpenNotes={() => setNotesOpen(true)}
              onUpdate={update.download}
              onRestart={update.restart}
              onDismiss={() => setDismissed(true)}
            />
          )
        }
      />
      <WhatsNewDialog open={notesOpen} onOpenChange={setNotesOpen} onUpdate={update.download} />
    </div>
  );
}

// The banner, while there's an update (stage): "Floqix 1.2.0 is available.", with What's
// new (onOpenNotes) and Update (onUpdate); then how far its download has got (progress),
// with a line along its foot that fills; then that it's ready, with Restart now
// (onRestart). Its ✕ closes it (onDismiss), but not while it downloads. Otherwise
// there's none.
//
// Its look: a white card over the chat, at the top of its column, with the hairline
// edge, 10px corners and the small raised button's line under it (shadow-elevation-sm),
// as jump-to-latest has. In it, a 16px icon in the accent blue, 13px text, What's new as
// a link, the popup's smaller main button, and a quiet ✕ (IconButton).
interface UpdateBannerProps {
  stage: UpdateStage;
  progress: number;
  onOpenNotes: () => void;
  onUpdate: () => void;
  onRestart: () => void;
  onDismiss: () => void;
}

function UpdateBanner({ stage, progress, onOpenNotes, onUpdate, onRestart, onDismiss }: UpdateBannerProps) {
  if (stage !== 'available' && stage !== 'downloading' && stage !== 'ready') return null;

  function handleOpenNotes() {
    onOpenNotes();
  }

  function handleUpdate() {
    onUpdate();
  }

  function handleRestart() {
    onRestart();
  }

  function handleDismiss() {
    onDismiss();
  }

  const text =
    stage === 'available'
      ? `Floqix ${UpdateSimulation.LATEST} is available.`
      : stage === 'downloading'
        ? `Downloading Floqix ${UpdateSimulation.LATEST}… ${Math.floor(progress)}%`
        : `Floqix ${UpdateSimulation.LATEST} is ready. Restart to finish updating.`;

  return (
    <div className="mx-auto w-full max-w-[540px] animate-in px-4 pt-3 duration-200 fade-in-0">
      <div
        role="status"
        className="relative flex h-11 items-center gap-2.5 overflow-hidden rounded-[10px] border border-border bg-card pr-2 pl-3 shadow-elevation-sm"
      >
        <span className="flex text-accent-blue">
          {stage === 'ready' ? <Refresh size={16} aria-hidden="true" /> : <ArrowUpCircle size={16} aria-hidden="true" />}
        </span>
        <p className="min-w-0 flex-1 truncate text-control tabular-nums">{text}</p>
        {stage === 'available' && (
          <>
            <button
              type="button"
              onClick={handleOpenNotes}
              className="cursor-pointer text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline"
            >
              What's new
            </button>
            <button type="button" onClick={handleUpdate} className={DIALOG_BUTTONS_SMALL.primary}>
              Update
            </button>
          </>
        )}
        {stage === 'ready' && (
          <button type="button" onClick={handleRestart} className={DIALOG_BUTTONS_SMALL.primary}>
            Restart now
          </button>
        )}
        {stage !== 'downloading' && (
          <IconButton label="Close" onClick={handleDismiss}>
            <X size={14} aria-hidden="true" />
          </IconButton>
        )}
        {stage === 'downloading' && (
          <span className="absolute inset-x-0 bottom-0">
            <ProgressLine progress={progress} />
          </span>
        )}
      </div>
    </div>
  );
}
