import { useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoHostsPage } from './components/demo-hosts-page/DemoHostsPage';
import { FaultList } from './components/FaultList';

// The demo: what's wrong with each host, which the page doesn't say (FaultList); the Hosts page,
// whose Reconnect works; and Start over, which has them all fail afresh.
export function ReconnectDemo() {
  const runIds = IdSource.useIdSource();
  const [runId, setRunId] = useState(0);

  function handleStartOver() {
    setRunId(runIds.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <FaultList />
      <DemoHostsPage key={runId} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
          Start over
        </button>
        <p className="min-w-0 flex-1 basis-64 text-small text-muted-foreground">
          Nothing here is real: no browser opens, and the command counts as run a few seconds after you click Copy, which copies nothing.
        </p>
      </div>
    </div>
  );
}
