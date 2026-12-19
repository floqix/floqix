import { Tabs } from 'radix-ui';
import { IpField } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/IpField';
import { NewHostSteps } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/new-host-steps/NewHostSteps';
import type { HostSystem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';

// As in the Add a host popup (AddHostDialog). Kept whole for Tailwind to find.
const TAB =
  'h-7 cursor-pointer rounded-md text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevation-sm data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground';
const PANEL =
  'min-h-0 overflow-y-auto px-5 pt-5 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]';

// What Add a host asks, as AddHostDialog lays it out today, with the app's own fields:
// the Existing host and New host tabs (way) in a light grey track, and under them the IP
// address (IpField), or a new host's three steps (NewHostSteps), its system and the
// address. What's wrong with the address as an address (problem) shows under it. While
// locked, such as while the host at the address is checked, none of it takes the
// keyboard or clicks, and it looks as it did.
interface AddHostFieldsProps {
  way: string;
  system: HostSystem | undefined;
  address: string;
  problem: string | undefined;
  locked?: boolean;
  onWayChange: (way: string) => void;
  onSystemChange: (system: HostSystem) => void;
  onAddressChange: (address: string) => void;
}

export function AddHostFields({ way, system, address, problem, locked = false, onWayChange, onSystemChange, onAddressChange }: AddHostFieldsProps) {
  return (
    <Tabs.Root value={way} onValueChange={onWayChange} inert={locked} className="flex min-h-0 flex-col">
      <Tabs.List aria-label="Which host" className="mx-5 mt-1 grid shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
        <Tabs.Trigger value="existing" className={TAB}>
          Existing host
        </Tabs.Trigger>
        <Tabs.Trigger value="new" className={TAB}>
          New host
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="existing" tabIndex={-1} className={PANEL}>
        <IpField value={address} hint="It already runs the container." problem={problem} onChange={onAddressChange} />
      </Tabs.Content>
      <Tabs.Content value="new" tabIndex={-1} className={PANEL}>
        <NewHostSteps system={system} address={address} problem={problem} onSystemChange={onSystemChange} onAddressChange={onAddressChange} />
      </Tabs.Content>
    </Tabs.Root>
  );
}
