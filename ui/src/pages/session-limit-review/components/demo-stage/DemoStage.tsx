import type { ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import type { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { MarkPicker } from './components/MarkPicker';

// A demo: over the window (children), what to try in it (hint), in 12px grey, and then,
// under that, which mark a session that waits has (mark, picked through onMarkChange), a
// button that sends all five sessions a message, and Start over, which puts the project
// back as it was at first, and with it whatever the option had open (onStartOver).
interface DemoStageProps {
  project: DemoProject;
  hint: string;
  mark: MarkKind;
  onMarkChange: (mark: MarkKind) => void;
  onStartOver: () => void;
  children: ReactNode;
}

export function DemoStage({ project, hint, mark, onMarkChange, onStartOver, children }: DemoStageProps) {
  function handleSendAll() {
    project.sendAll();
  }

  function handleStartOver() {
    project.startOver();
    onStartOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small text-muted-foreground">{hint}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleSendAll} className={DIALOG_BUTTONS_SMALL.primary}>
            Send all five a message
          </button>
          <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
            Start over
          </button>
        </div>
        <MarkPicker value={mark} onChange={onMarkChange} />
      </div>
      {children}
    </div>
  );
}
