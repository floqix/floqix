import type { DemoHost } from '../lib/interfaces/DemoHost';

// Where a project is, after its name: a 12px box in a container, or a rack on an SSH host, in
// faint grey, which says which one as you point at it. A project on the local machine has none.
interface PlaceIconProps {
  host: DemoHost;
}

export function PlaceIcon({ host }: PlaceIconProps) {
  if (host.local) return null;
  return (
    <span title={`It's ${host.where}`} className="flex shrink-0">
      <host.Icon size={12} aria-hidden="true" className="text-passive" />
      <span className="sr-only">, {host.where}</span>
    </span>
  );
}
