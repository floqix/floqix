import type { DemoHealth } from '../lib/demoHealth';
import { DemoHosts } from '../lib/demoHosts';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// What happened on build-box before whatever is wrong there now.
const BEFORE = [
  { when: '3h ago', what: 'Connected. Every check passed.' },
  { when: 'Yesterday 18:52', what: 'Sign-in passed again.' },
  { when: 'Yesterday 18:40', what: 'Sign-in failed. Refused by Anthropic.' },
  { when: 'Thursday 09:15', what: 'Updated to 1.8.1.' },
];

// The last changes on a host in option C (host), the latest first: what's wrong now (health),
// and what happened before. In the app, nothing keeps them yet, and a host from before the
// health checks has none to keep.
interface HealthChangesProps {
  host: DemoHost;
  health: DemoHealth;
}

export function HealthChanges({ host, health }: HealthChangesProps) {
  const now = health.failed().map((check) => ({ when: `${check.since} ago`, what: `${check.name} failed. ${check.result}.` }));
  const connected = { when: '3h ago', what: health.isOutdated() ? 'Connected.' : `${host.kind === 'local' ? 'Floqix started' : 'Connected'}. Every check passed.` };
  const before = host.key === DemoHosts.TROUBLED && !health.isOutdated() ? BEFORE : [connected];

  return (
    <ul className="flex flex-col gap-1.5 px-4 py-3">
      {[...now, ...before].map(({ when, what }) => (
        <li key={`${when} ${what}`} className="flex gap-4 text-control">
          <span className="w-28 shrink-0 text-muted-foreground tabular-nums">{when}</span>
          <span className="min-w-0 text-foreground">{what}</span>
        </li>
      ))}
    </ul>
  );
}
