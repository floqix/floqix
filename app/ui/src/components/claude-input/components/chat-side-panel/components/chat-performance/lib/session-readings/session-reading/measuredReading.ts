import type { SessionResourceUsage } from '@/lib/bridge';
import { SessionReading } from './sessionReading';

// A session's usage, as read: how many processes it runs and what they take.
export class MeasuredReading extends SessionReading {
  override readonly usage: SessionResourceUsage;

  constructor(usage: SessionResourceUsage) {
    super();
    this.usage = usage;
  }

  processesLine() {
    const count = this.usage.session.processes;
    if (count === 0) return 'Nothing running';
    return `${count} ${count === 1 ? 'process' : 'processes'}`;
  }
}
