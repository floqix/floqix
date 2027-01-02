import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { Refresh } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoHost } from '../lib/demo-host/demoHost';
import { DemoSituations } from '../lib/demo-situation/demoSituations';
import { SituationPicker } from './SituationPicker';

// A demo of an option: what to try in it (hint), with what it starts from, which every demo shares
// (SituationPicker) and Start over, which starts this one again; and 720px of the app's centre panel,
// which children draws over, given the demo's host (see DemoHost). Between them, it says what a
// button that does nothing here would do in the app.
//
// The frame reaches both edges of the option's card, so that the page in it has as much of the
// window's width as it can, and the page's column stays in its middle as a panel opens beside it, as
// it does in the app's centre panel (see centre-column, whose --centre-home it sets). Escape stays in
// it.
interface DemoFrameProps {
  hint: string;
  children: (host: DemoHost) => ReactNode;
}

export function DemoFrame({ hint, children }: DemoFrameProps) {
  const situation = DemoSituations.usePicked();
  const ids = IdSource.useIdSource();
  const [run, setRun] = useState(() => ({ id: 0, situation, host: situation.newHost() }));
  if (run.situation !== situation) setRun({ id: ids.newId(), situation, host: situation.newHost() });
  const { host } = run;
  DemoHost.useChanges(host);

  function handleStartOver() {
    setRun({ id: ids.newId(), situation, host: situation.newHost() });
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
      <p role="status" className="min-h-4 text-small text-pretty text-foreground">
        {host.note()}
      </p>
      <div
        key={run.id}
        data-demo
        onKeyDown={handleKeyDown}
        className="@container relative -mx-5 h-[720px] overflow-clip border-y border-border bg-background [--centre-home:50cqw]"
      >
        {children(host)}
      </div>
    </div>
  );
}
