import { ChevronDown, Monitor, Plus, Servers } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/menuStyles';
import type { Host } from '@/lib/bridge';
import { HostStatuses } from '@/lib/hostStatuses';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';

// A row of the menu that's a computer to pick: the app's menu row (MenuStyles.ROW),
// with the 7% fill of what's picked on the one picked.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// The New project popup's Machine field: where the project is, This computer (hostId
// undefined) or the app's container on one of the hosts (hosts), whose number goes to
// onChange. A container the app can't reach says Offline after its name, and can still be
// picked (see HostStatuses). Add a container…, under a line at the end, asks for the Add a
// container popup through onAddHost. As the user asked, adding containers is a feature in
// development (see FeaturesInDevelopment.HOSTS): until it's turned on, Add a container…
// is greyed out, and the keyboard passes over it, with "In development" under it, as a
// commit's menu says why a row can't be chosen yet (see CommitMenuItems). id names the
// button for the field's label.
//
// Its look: a raised grey button showing what's picked, with its icon, a monitor or a
// server, and a 16px chevron at half strength; and the list under it, lined up with its
// right end, in the app's menu (see menuStyles), at least as wide as the button, a row
// that can't be chosen in light grey, icon and all, and the note under it in 11px light
// grey, lined up with its words. It's a menu rather than a select, as it also holds Add a
// container….
interface MachineSelectProps {
  id: string;
  hosts: Host[];
  hostId: number | undefined;
  onChange: (hostId: number | undefined) => void;
  onAddHost: () => void;
}

export function MachineSelect({ id, hosts, hostId, onChange, onAddHost }: MachineSelectProps) {
  const hostStatuses = HostStatuses.useHostStatuses();
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  const hostsOn = features.isOn(FeaturesInDevelopment.HOSTS.id);
  const host = hosts.find((each) => each.id === hostId);
  const Icon = host ? Servers : Monitor;

  // Radix hands back the value of the row picked: "this" or a host's number.
  function handleValueChange(value: string) {
    if (value === 'this') onChange(undefined);
    else if (hosts.some((each) => String(each.id) === value)) onChange(Number(value));
  }

  function handleAddHost() {
    onAddHost();
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button id={id} type="button" className={`${DIALOG_BUTTONS.secondary} max-w-[65%]`}>
          <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{host?.name ?? 'This computer'}</span>
          <ChevronDown size={16} aria-hidden="true" className="shrink-0 opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        {/* The app's menu panel (MenuStyles.PANEL), at least as wide as the button. */}
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          collisionPadding={16}
          className="z-50 flex w-max max-w-80 min-w-(--radix-dropdown-menu-trigger-width) origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={hostId === undefined ? 'this' : String(hostId)} onValueChange={handleValueChange} className="flex flex-col gap-px">
            <DropdownMenu.RadioItem value="this" className={PICK_ROW}>
              <Monitor size={15} aria-hidden="true" />
              This computer
            </DropdownMenu.RadioItem>
            {hosts.map((each) => (
              <DropdownMenu.RadioItem key={each.id} value={String(each.id)} className={PICK_ROW}>
                <Servers size={15} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{each.name}</span>
                {hostStatuses.statusOf(each.id) !== 'connected' && <span className="shrink-0 text-small text-muted-foreground">Offline</span>}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item
            disabled={!hostsOn}
            onSelect={handleAddHost}
            className={`${MenuStyles.ROW} ${hostsOn ? MenuStyles.ROW_GREY : MenuStyles.ROW_UNAVAILABLE}`}
          >
            <Plus size={15} aria-hidden="true" />
            Add a container…
          </DropdownMenu.Item>
          {hostsOn ? null : (
            <DropdownMenu.Label className="pr-2 pb-1 pl-[33px] text-caption-snug text-passive">In development</DropdownMenu.Label>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
