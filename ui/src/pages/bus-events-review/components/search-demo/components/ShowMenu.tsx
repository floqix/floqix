import type { ReactNode } from 'react';
import { Activity, Check, ChevronDown, DangerTriangle, GitCommit, GitPullRequest, Lightning } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { ToolbarButton } from '@/components/tasks-page/lib/toolbarButton';
import type { DemoBus } from '../../../lib/demoBus';
import { EventWords } from '../../../lib/eventWords';
import { HostIcon } from '../../HostIcon';
import type { EventFilter } from '../lib/eventFilter';

// The icon of each type of event.
const TYPE_ICONS: Record<string, typeof Activity> = {
  SessionStateChangedEvent: Activity,
  ProcessEventLostEvent: DangerTriangle,
  CommitStatusChangedEvent: GitCommit,
  PullRequestStatusChangedEvent: GitPullRequest,
};

// The app's menu, but 240px wide rather than 192, for the types' names.
const PANEL =
  'z-50 flex w-60 flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none origin-(--radix-dropdown-menu-content-transform-origin) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150';

// Show, over option B's table, which is the Tasks page's: its button says what shows (filter), and
// opens a menu with a checkbox for each type of event there is and, once there's more than the
// local machine, for each host, with how many of the events it has. Checking one, or clearing it,
// changes the table at once (onChange), and leaves the menu open for the next.
interface ShowMenuProps {
  bus: DemoBus;
  filter: EventFilter;
  onChange: (filter: EventFilter) => void;
}

export function ShowMenu({ bus, filter, onChange }: ShowMenuProps) {
  const events = bus.events();
  const types = [...new Set(events.map((event) => event.type))].sort();
  const label = filter.label(types, bus.hosts);

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" aria-label={`Show: ${label}`} className={ToolbarButton.LOOK}>
          <span className="text-muted-foreground">Show</span>
          <span className="max-w-40 truncate">{label}</span>
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} collisionPadding={16} className={PANEL}>
          {types.length === 0 && <p className="px-2 py-1.5 text-control text-muted-foreground">No events yet</p>}
          {types.map((type) => {
            const Icon = TYPE_ICONS[type] ?? Lightning;
            return (
              <ShowRow
                key={type}
                icon={<Icon size={15} aria-hidden="true" className="text-muted-foreground" />}
                label={EventWords.briefType(type)}
                count={events.filter((event) => event.type === type).length}
                checked={filter.showsType(type)}
                onCheckedChange={(checked) => onChange(filter.withType(type, checked))}
              />
            );
          })}
          {bus.hosts.length > 1 && <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />}
          {bus.hosts.length > 1 &&
            bus.hosts.map((host) => (
              <ShowRow
                key={host.id}
                icon={<HostIcon kind={host.kind} />}
                label={host.name}
                count={events.filter((event) => event.hostId === host.id).length}
                checked={filter.showsHost(host.id)}
                onCheckedChange={(checked) => onChange(filter.withHost(host.id, checked))}
              />
            ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

// A row of the menu, drawn as those of the Tasks page's Show: a checkbox, the icon, the label and
// the count in light grey.
interface ShowRowProps {
  icon: ReactNode;
  label: string;
  count: number;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

function ShowRow({ icon, label, count, checked, onCheckedChange }: ShowRowProps) {
  // Radix closes the menu on a pick, unless it's told not to.
  function handleSelect(event: Event) {
    event.preventDefault();
  }

  function handleCheckedChange(next: boolean) {
    onCheckedChange(next);
  }

  return (
    <DropdownMenu.CheckboxItem checked={checked} onCheckedChange={handleCheckedChange} onSelect={handleSelect} className={`${MenuStyles.ROW} text-foreground`}>
      <span
        aria-hidden="true"
        className={`grid size-4 shrink-0 place-items-center rounded-sm border ${checked ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-field'}`}
      >
        <DropdownMenu.ItemIndicator>
          <Check size={12} stroke={2.5} />
        </DropdownMenu.ItemIndicator>
      </span>
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="text-small text-passive tabular-nums">{count}</span>
    </DropdownMenu.CheckboxItem>
  );
}
