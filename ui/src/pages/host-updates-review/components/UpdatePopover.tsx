import { ArrowUpCircle } from '@mynaui/icons-react';
import { Popover } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { DemoHostList } from '../lib/demoHostList';
import type { HostMarkProps } from '../lib/interfaces/HostMarkProps';

// Option B's mark after a host's name: the arrow in the accent blue, a button whose click
// opens a small panel with the version it has and the latest, whether Claude is working
// there, and Update, which opens the update itself.
export function UpdatePopover({ host, onUpdate }: HostMarkProps) {
  const working = DemoHostList.workingIn(host);

  function handleUpdate() {
    onUpdate();
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`Update available for ${host.name}`}
          title="Update available"
          className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-md text-accent-blue outline-none hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowUpCircle size={14} aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} collisionPadding={8} className={`${MenuStyles.PANEL} w-64 gap-2 p-3`}>
          <p className="text-control font-medium text-foreground">Update available</p>
          <p className="text-small text-muted-foreground">
            {host.name} is on version {host.version}, and {DemoHostList.LATEST} is the latest.
            {working > 0 && ` Claude is working in ${working} ${working === 1 ? 'session' : 'sessions'} there, which updating stops.`}
          </p>
          <Popover.Close asChild>
            <button type="button" onClick={handleUpdate} className={`self-start ${DIALOG_BUTTONS_SMALL.primary}`}>
              Update
            </button>
          </Popover.Close>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
