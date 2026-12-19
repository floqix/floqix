import { useState } from 'react';
import { ArrowUpCircle, Refresh } from '@mynaui/icons-react';
import { UpdateSimulation, type UpdateStage } from '../lib/updateSimulation';
import { DemoBar } from './DemoBar';
import { MiniWindow } from './MiniWindow';
import { WhatsNewDialog } from './WhatsNewDialog';

// The systems the demo can show the window on: Windows, where the app draws its own
// title bar, and macOS, where the system draws it, as Linux's does.
const SYSTEMS = [
  { value: 'windows', label: 'Windows' },
  { value: 'mac', label: 'macOS and Linux' },
] as const;

// Option B: a pill in the title bar, before the window's buttons, only while there's an
// update to get. The app draws its own title bar only on Windows, so on macOS and Linux
// the pill goes to the nearest place the app draws: the centre panel's top corner,
// before the side panel's button. The switch over the window shows either.
export function TitlebarPillDemo() {
  const update = UpdateSimulation.useUpdateSimulation();
  const [notesOpen, setNotesOpen] = useState(false);
  const [system, setSystem] = useState<'windows' | 'mac'>('windows');

  const pill = (
    <UpdatePill
      stage={update.stage}
      progress={update.progress}
      onOpenNotes={() => setNotesOpen(true)}
      onRestart={update.restart}
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Update to see what's new, then Update. Once it has downloaded, the pill restarts the app."
        onStartOver={update.startOver}
      />
      <div role="group" aria-label="System" className="grid w-fit grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
        {SYSTEMS.map((option) => (
          <SystemButton
            key={option.value}
            label={option.label}
            pressed={system === option.value}
            onPress={() => setSystem(option.value)}
          />
        ))}
      </div>
      <MiniWindow
        system={system}
        restarting={update.stage === 'restarting'}
        titlebar={system === 'windows' ? <span className="mr-2 flex">{pill}</span> : undefined}
        panelCorner={system === 'mac' ? pill : undefined}
      />
      <WhatsNewDialog open={notesOpen} onOpenChange={setNotesOpen} onUpdate={update.download} />
    </div>
  );
}

// One side of the switch between the systems (label), pressed while the window shows it,
// and reporting a press through onPress. It's drawn as the Add a host popup's tabs are:
// 28px, 13px medium text, white and raised while pressed, grey otherwise.
interface SystemButtonProps {
  label: string;
  pressed: boolean;
  onPress: () => void;
}

function SystemButton({ label, pressed, onPress }: SystemButtonProps) {
  function handleClick() {
    onPress();
  }

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={handleClick}
      className={[
        'h-7 cursor-pointer rounded-md px-3 text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
        pressed ? 'bg-card text-foreground shadow-elevation-sm' : 'text-muted-foreground hover:text-foreground',
      ].join(' ')}
    >
      {label}
    </button>
  );
}

// The pill, while there's an update (stage): "Update", which opens what's new
// (onOpenNotes); then "Downloading" with how far it's got (progress), taking no clicks;
// then "Restart to update", which restarts the app (onRestart). Otherwise there's none.
//
// Its look: a 24px pill of 12px medium text after a 14px icon. While it asks for a
// click, it's a filled button in the accent blue, as a permission prompt's Allow once
// is, with white text, darkening 7% as you point at it and 14% as you press it. While it
// downloads, it's white with the hairline edge and grey text, as nothing waits on you.
interface UpdatePillProps {
  stage: UpdateStage;
  progress: number;
  onOpenNotes: () => void;
  onRestart: () => void;
}

function UpdatePill({ stage, progress, onOpenNotes, onRestart }: UpdatePillProps) {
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
        'flex h-6 shrink-0 animate-in items-center gap-1.5 rounded-full border pr-2.5 pl-2 text-small font-medium whitespace-nowrap outline-none duration-200 fade-in-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        downloading
          ? 'cursor-default border-border bg-card text-muted-foreground tabular-nums'
          : 'cursor-pointer border-button-edge bg-button text-on-dark shadow-control transition-[background-color] [--button-color:var(--color-accent-blue)] hover:bg-button-hover active:bg-button-active',
      ].join(' ')}
    >
      {stage === 'ready' ? <Refresh size={14} aria-hidden="true" /> : <ArrowUpCircle size={14} aria-hidden="true" />}
      {stage === 'available' ? 'Update' : downloading ? `Downloading ${Math.floor(progress)}%` : 'Restart to update'}
    </button>
  );
}
