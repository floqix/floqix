import { useState, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoHost } from '../../lib/demoHost';
import { DemoScenario, type DemoFailure, type DemoKind } from '../../lib/demoScenario';
import { DemoOnlyButton } from '../DemoOnlyButton';
import { ScenarioPickers } from './components/ScenarioPickers';

// A demo of an option (children, drawn for the host that failed): over it, what went wrong and
// where, which every demo shares (ScenarioPickers), and under it, what you'd do outside the app,
// as a button, and Start over. Another pick, or Start over, has the host fail afresh.
interface DemoStageProps {
  canRestart: boolean;
  children: (host: DemoHost) => ReactNode;
}

export function DemoStage({ canRestart, children }: DemoStageProps) {
  const { failure, kind } = DemoScenario.useDemoScenario();
  const runIds = IdSource.useIdSource();
  const [runId, setRunId] = useState(0);

  function handleStartOver() {
    setRunId(runIds.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <ScenarioPickers failure={failure} kind={kind} />
      <DemoRun key={`${failure} ${kind} ${runId}`} failure={failure} kind={kind} canRestart={canRestart} onStartOver={handleStartOver}>
        {children}
      </DemoRun>
    </div>
  );
}

// One run of a demo, from the host failing.
interface DemoRunProps extends DemoStageProps {
  failure: DemoFailure;
  kind: DemoKind;
  onStartOver: () => void;
}

function DemoRun({ failure, kind, canRestart, onStartOver, children }: DemoRunProps) {
  const host = DemoHost.useDemoHost(failure, kind, canRestart);

  function handleStartOver() {
    onStartOver();
  }

  return (
    <>
      {children(host)}
      <div className="flex min-h-7 flex-wrap items-center gap-2">
        <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
          Start over
        </button>
        <DemoOnlyButton host={host} />
      </div>
    </>
  );
}
