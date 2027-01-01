import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Refresh } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoSituations } from '../lib/demo-situation/demoSituations';
import { DemoContainer } from '../lib/demo-container/demoContainer';
import type { DemoContainerOptions } from '../lib/interfaces/DemoContainerOptions';
import { FolderPicker } from './FolderPicker';
import { RemoteTerminal } from './RemoteTerminal';
import { SituationPicker } from './SituationPicker';

// A demo of an option: what to try in it (hint), with what it starts from, which every demo shares
// (SituationPicker) and Start over, which starts this one again; and 720px of the app's centre panel,
// which children draws over, given the demo's container (see DemoContainer, whose options are
// options). On a remote host, the host's terminal is under it (RemoteTerminal). The folder picker
// opens over it.
//
// The frame reaches both edges of the option's card, so that a dialog in it has as much of the
// window's width as it can. It clips what's in it, which nothing can scroll, so each dialog stays in
// its own demo. The first click or key in it starts what happens by itself, and lets a dialog take
// the focus. Escape stays in it.
interface DemoFrameProps {
  hint: string;
  options?: DemoContainerOptions;
  children: (container: DemoContainer) => ReactNode;
}

export function DemoFrame({ hint, options, children }: DemoFrameProps) {
  const situation = DemoSituations.usePicked();
  const ids = IdSource.useIdSource();
  const [run, setRun] = useState(() => ({ id: 0, situation, container: new DemoContainer(situation, options) }));
  if (run.situation !== situation) setRun({ id: ids.newId(), situation, container: new DemoContainer(situation, options) });
  const { container } = run;
  DemoContainer.useChanges(container);

  useEffect(() => () => container.stop(), [container]);

  // You asked for it, so it goes on by itself at once, without another click in it.
  function handleStartOver() {
    const again = new DemoContainer(situation, options);
    again.begin();
    setRun({ id: ids.newId(), situation, container: again });
  }

  function handleUse() {
    container.begin();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') event.stopPropagation();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">
        {hint} {situation.about}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SituationPicker picked={situation} />
        <button type="button" onClick={handleStartOver} className={PageButtons.QUIET_SM}>
          <Refresh size={14} aria-hidden="true" className="shrink-0" />
          Start over
        </button>
      </div>
      <div
        key={run.id}
        data-demo
        onPointerDownCapture={handleUse}
        onKeyDownCapture={handleUse}
        onKeyDown={handleKeyDown}
        className="relative -mx-5 h-[720px] overflow-clip border-y border-border bg-background"
      >
        {children(container)}
        {container.folders.isPicking() && <FolderPicker folders={container.machine.folders} onPick={container.folders.pick} />}
      </div>
      {!container.machine.isLocal && <RemoteTerminal container={container} />}
    </div>
  );
}
