import { HostLineDemo } from './host-line-demo/HostLineDemo';

// Option B's demo: the snippet prints the address the internet sees the host at alone.
export function InternetAddressDemo() {
  return <HostLineDemo printed="internet" />;
}
