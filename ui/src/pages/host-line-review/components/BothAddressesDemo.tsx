import { HostLineDemo } from './host-line-demo/HostLineDemo';

// Option C's demo: the snippet prints both of the host's addresses, its name first, as it
// does now, and the field offers the other.
export function BothAddressesDemo() {
  return <HostLineDemo printed="both" />;
}
