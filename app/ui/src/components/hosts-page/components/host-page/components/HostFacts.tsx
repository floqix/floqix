import type { ReactNode } from 'react';
import { HostStatusCell } from '@/components/hosts-page/components/HostStatusCell';
import { HostVersionCell } from '@/components/hosts-page/components/HostVersionCell';
import type { HostListing } from '@/components/hosts-page/lib/interfaces/HostListing';

// What a host's row says of it (listing), under its page's heading: its status, without
// Reconnect, which is with what's wrong, and the version of its host server, with a link to its
// update when it has one (onUpdate). Each is under its column's name, in 12px grey, between two
// hairlines.
interface HostFactsProps {
  listing: HostListing;
  onUpdate: () => void;
}

export function HostFacts({ listing, onUpdate }: HostFactsProps) {
  return (
    <dl className="flex flex-wrap gap-y-3 border-y border-divider py-3">
      <Fact name="Status">
        <HostStatusCell name={listing.name} status={listing.status} />
      </Fact>
      <Fact name="Version">
        <HostVersionCell listing={listing} onUpdate={onUpdate} />
      </Fact>
    </dl>
  );
}

// One of them: its name (name) over what it is (children), in a column wide enough that the next
// stays where it is as it changes.
interface FactProps {
  name: string;
  children: ReactNode;
}

function Fact({ name, children }: FactProps) {
  return (
    <div className="flex w-44 shrink-0 flex-col gap-1">
      <dt className="text-small text-muted-foreground">{name}</dt>
      <dd className="flex min-h-6 items-center">{children}</dd>
    </div>
  );
}
