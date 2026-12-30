import { ChevronDown, Plus } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { DemoApp } from '../lib/demo-app/demoApp';
import type { ProjectDraft } from '../lib/projectDraft';

// Where a project's sessions run, on a page: a button that opens a menu of the local machine, the
// containers and SSH hosts, and Add a container or host, which does nothing here, drawn as a task's
// project is (see ProjectSelect). A project that's there already can't move, so its settings only say
// where it is.
interface WherePickerProps {
  demo: DemoApp;
  draft: ProjectDraft;
  labelId: string;
}

export function WherePicker({ demo, draft, labelId }: WherePickerProps) {
  const host = draft.host();
  const state = host.offline ? <span className="shrink-0 text-muted-foreground">Offline</span> : undefined;

  function handleValueChange(name: string) {
    const picked = demo.hosts.find((each) => each.name === name);
    if (picked) draft.pickHost(picked);
  }

  if (!demo.isNew()) {
    return (
      <p className="flex min-h-7 min-w-0 items-center gap-1.5 text-control text-foreground">
        <host.Icon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <span className="min-w-0 truncate">{host.name}</span>
        {state && <span className="text-small">{state}</span>}
      </p>
    );
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" aria-labelledby={`${labelId} ${labelId}-host`} className={`${DIALOG_BUTTONS_SMALL.secondary} max-w-full`}>
          <host.Icon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span id={`${labelId}-host`} className="min-w-0 truncate">
            {host.name}
          </span>
          {state}
          <ChevronDown size={14} aria-hidden="true" className="shrink-0 opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          collisionPadding={16}
          className="z-50 flex w-max max-w-80 min-w-(--radix-dropdown-menu-trigger-width) origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150"
        >
          <DropdownMenu.RadioGroup value={host.name} onValueChange={handleValueChange} className="flex flex-col gap-px">
            {demo.hosts.map((each) => (
              <DropdownMenu.RadioItem key={each.name} value={each.name} className={`${MenuStyles.ROW_WITH_NOTE} ${MenuStyles.ROW_PICK}`}>
                <span className="flex h-5 items-center">
                  <each.Icon size={15} aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{each.name}</span>
                  <span className="truncate text-caption text-muted-foreground">{each.offline ? `${each.note} · Offline` : each.note}</span>
                </span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Plus size={15} aria-hidden="true" />
            <span className="truncate">Add a container or host</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
