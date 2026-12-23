import { ChevronDown, Monitor, Plus, Servers } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/menuStyles';
import type { Host } from '@/lib/bridge';

// A row of the menu that's a computer to pick: the app's menu row (MenuStyles.ROW),
// with the 7% fill of what's picked on the one picked.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// New project's Machine field in a demo, as the app's (MachineSelect) but for the
// containers on the demo's hosts (hosts), every one of them reached, and with Add a
// container… always there to pick, as in the app once Containers is turned on in
// Settings' In development tab: This computer (hostId undefined) or a container, whose
// host's number goes to onChange, and under a line at the end Add a container…, which
// asks for Add a container through onAddHost. id names the button for the field's label.
//
// For option D, which sets a new container up in New project itself, the last row is New
// container… instead (newHostRow), and while it's picked (newHost), the button says New
// container, with a +, and no row is checked.
//
// While glowing, the button lights up in the blue a container's row lights up in once
// it's added (see HostRow), at full strength for 150ms, then fading out over a second,
// and then onGlowEnd, to show the container Add a container has just added is the one
// picked. Under reduced motion it doesn't light up.
interface DemoMachineSelectProps {
  id: string;
  hosts: Host[];
  hostId: number | undefined;
  newHostRow?: boolean;
  newHost?: boolean;
  glowing?: boolean;
  onGlowEnd?: () => void;
  onChange: (hostId: number | undefined) => void;
  onAddHost: () => void;
}

export function DemoMachineSelect({
  id,
  hosts,
  hostId,
  newHostRow = false,
  newHost = false,
  glowing = false,
  onGlowEnd,
  onChange,
  onAddHost,
}: DemoMachineSelectProps) {
  const host = hosts.find((each) => each.id === hostId);
  let Icon = host ? Servers : Monitor;
  let picked = host?.name ?? 'This computer';
  if (newHost) {
    Icon = Plus;
    picked = 'New container';
  }
  let value = hostId === undefined ? 'this' : String(hostId);
  if (newHost) value = '';

  // Radix hands back the value of the row picked: "this" or a host's number.
  function handleValueChange(value: string) {
    if (value === 'this') onChange(undefined);
    else if (hosts.some((each) => String(each.id) === value)) onChange(Number(value));
  }

  function handleAddHost() {
    onAddHost();
  }

  function handleGlowEnd() {
    onGlowEnd?.();
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button id={id} type="button" className={`${DIALOG_BUTTONS.secondary} relative max-w-[65%]`}>
          {glowing && (
            <span
              aria-hidden="true"
              onAnimationEnd={handleGlowEnd}
              className="pointer-events-none absolute inset-0 animate-out rounded-[inherit] bg-renamed-glow fade-out-0 delay-150 duration-1000 ease-in-out fill-mode-both motion-reduce:hidden"
            />
          )}
          <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{picked}</span>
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
          <DropdownMenu.RadioGroup value={value} onValueChange={handleValueChange} className="flex flex-col gap-px">
            <DropdownMenu.RadioItem value="this" className={PICK_ROW}>
              <Monitor size={15} aria-hidden="true" />
              This computer
            </DropdownMenu.RadioItem>
            {hosts.map((each) => (
              <DropdownMenu.RadioItem key={each.id} value={String(each.id)} className={PICK_ROW}>
                <Servers size={15} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{each.name}</span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item onSelect={handleAddHost} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Plus size={15} aria-hidden="true" />
            {newHostRow ? 'New container…' : 'Add a container…'}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
