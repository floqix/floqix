import { useState, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoHosts } from '../../lib/demoHosts';
import { DemoScenario, type DemoFailure, type DemoKind } from '../../lib/demoScenario';
import { DemoOnlyButton } from '../DemoOnlyButton';
import { ScenarioPickers } from './components/ScenarioPickers';

// A demo of an option (children, drawn for the page's containers and SSH host): over it, what
// went wrong and where, which every demo shares (ScenarioPickers), and what to press (hint), with
// what's different where the demo is narrow (narrowHint); under it, Start over, and what you'd do
// outside the app, as a button. Another pick, or Start over, has it fail afresh.
interface DemoStageProps {
  hint: string;
  narrowHint?: string;
  children: (hosts: DemoHosts) => ReactNode;
}

export function DemoStage({ hint, narrowHint, children }: DemoStageProps) {
  const { failure, kind } = DemoScenario.useDemoScenario();
  const runIds = IdSource.useIdSource();
  const [runId, setRunId] = useState(0);

  function handleStartOver() {
    setRunId(runIds.newId());
  }

  return (
    <div className="@container flex flex-col gap-3">
      <ScenarioPickers failure={failure} kind={kind} />
      <p className="text-small text-muted-foreground">
        {hint}
        {narrowHint && <span className="@2xl:hidden"> {narrowHint}</span>}
      </p>
      <DemoRun key={`${failure} ${kind} ${runId}`} failure={failure} kind={kind} onStartOver={handleStartOver}>
        {children}
      </DemoRun>
    </div>
  );
}

// One run of a demo, from one of them failing (failure, kind).
interface DemoRunProps {
  failure: DemoFailure;
  kind: DemoKind;
  onStartOver: () => void;
  children: (hosts: DemoHosts) => ReactNode;
}

function DemoRun({ failure, kind, onStartOver, children }: DemoRunProps) {
  const hosts = DemoHosts.useDemoHosts(failure, kind);

  function handleStartOver() {
    onStartOver();
  }

  return (
    <>
      {children(hosts)}
      <div className="flex min-h-7 flex-wrap items-center gap-2">
        <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
          Start over
        </button>
        <DemoOnlyButton host={hosts.failed()} />
      </div>
    </>
  );
}
