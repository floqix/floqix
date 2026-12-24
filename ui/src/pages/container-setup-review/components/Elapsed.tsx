import { useEffect, useState } from 'react';
import { SetupTime } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/lib/setupTime';

// How long part of a setup took, from one moment to another (from and to, as
// performance.now() has them), or has taken so far while it goes on (to undefined), as
// Add a host's chapters show it: 11px grey figures, such as "12s".
interface ElapsedProps {
  from: number;
  to: number | undefined;
}

export function Elapsed({ from, to }: ElapsedProps) {
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    if (to !== undefined) return undefined;
    const timer = window.setInterval(() => setNow(performance.now()), 100);
    return () => window.clearInterval(timer);
  }, [to]);

  const seconds = Math.max(0, (to ?? now) - from) / 1000;
  return <span className="min-w-8 text-right text-caption text-muted-foreground tabular-nums">{SetupTime.format(seconds)}</span>;
}
