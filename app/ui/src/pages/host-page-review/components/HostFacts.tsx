import type { ReactNode } from 'react';
import { HostVersionCell } from '@/components/hosts-page/components/HostVersionCell';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import type { DemoHealth } from '../lib/demoHealth';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { HealthStatus } from './HealthStatus';

// What a host's row says of it (host, health), under its page's heading: its status, with
// Reconnect where that helps and the page has it nowhere else (onReconnect), its version with
// its update (onUpdate), and its sessions by what Claude is doing in them, but while it's
// offline. Each is under its column's header.
interface HostFactsProps {
  host: DemoHost;
  health: DemoHealth;
  onReconnect?: () => void;
  onUpdate: () => void;
}

export function HostFacts({ host, health, onReconnect, onUpdate }: HostFactsProps) {
  return (
    <dl className="flex flex-wrap gap-y-3 border-y border-divider py-3">
      <Fact name="Status" width="w-44">
        <HealthStatus name={host.name} status={health.status()} onReconnect={health.reconnects() ? onReconnect : undefined} />
      </Fact>
      <Fact name="Version" width="w-32">
        <HostVersionCell listing={host} onUpdate={onUpdate} />
      </Fact>
      <Fact name="Sessions">
        {health.status() === 'offline' ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={host.sessions} />}
      </Fact>
    </dl>
  );
}

// The widths of the first two, about as wide as their columns in the table, so that the next stays
// where it is as they change. Kept whole for Tailwind to find.
type FactWidth = 'w-44' | 'w-32' | '';

// One of them: its name in 12px grey over what it is (children), in a column of its own (width).
interface FactProps {
  name: string;
  width?: FactWidth;
  children: ReactNode;
}

function Fact({ name, width = '', children }: FactProps) {
  return (
    <div className={`flex shrink-0 flex-col gap-1 ${width}`}>
      <dt className="text-small text-muted-foreground">{name}</dt>
      <dd className="flex min-h-6 items-center">{children}</dd>
    </div>
  );
}
