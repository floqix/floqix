import { useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import type { PickupOption } from '@/pages/task-pickup-review/lib/interfaces/PickupOption';
import { DemoApp } from './components/demo-app/DemoApp';

// One option of the review working: a small copy of the app as the option has it (option),
// under a line with what to try in it (hint), in 12px grey, and Start over, which puts it
// back as it began.
interface PickupDemoProps {
  option: PickupOption;
  hint: string;
}

export function PickupDemo({ option, hint }: PickupDemoProps) {
  const runIds = IdSource.useIdSource();
  // Each run of the demo is a DemoApp of its own.
  const [runId, setRunId] = useState(0);

  function handleStartOver() {
    setRunId(runIds.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
        <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
          Start over
        </button>
      </div>
      <DemoApp key={runId} option={option} />
    </div>
  );
}
