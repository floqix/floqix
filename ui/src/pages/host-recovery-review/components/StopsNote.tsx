import { DangerTriangle } from '@mynaui/icons-react';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { DemoWords } from '../lib/demoWords';

// That restarting what runs Claude on a host stops Claude there, in amber, for as many sessions
// as it works in now. There's none while it works in none.
interface StopsNoteProps {
  host: DemoHost;
}

export function StopsNote({ host }: StopsNoteProps) {
  const working = host.sessions().working().length;
  if (working === 0) return null;

  return (
    <p className="flex items-start gap-1.5 text-small-relaxed text-foreground">
      <span className="flex h-lh shrink-0 items-center">
        <DangerTriangle size={14} aria-hidden="true" className="text-caution" />
      </span>
      Claude is working in {DemoWords.sessions(working)} there, which restarting stops.
    </p>
  );
}
