import type { HostMarkProps } from '../lib/interfaces/HostMarkProps';
import { FixButton } from './FixButton';

// Option A's Update, after the host's status, as Retry, Install and Sign in are.
export function StatusUpdateButton({ host, onUpdate }: HostMarkProps) {
  return <FixButton label={`Update ${host.name}`} words="Update" onClick={onUpdate} />;
}
