import { useState } from 'react';
import { FolderPlus, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/menuStyles';
import type { DemoHosts } from '../lib/demoHosts';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// The ⋮ of a host, with New project and, but for the local machine, Remove, which asks first
// as the sidebar's does.
interface HostActionsProps {
  host: DemoHost;
  demo: DemoHosts;
}

export function HostActions({ host, demo }: HostActionsProps) {
  const [confirming, setConfirming] = useState(false);
  const kind = host.kind === 'container' ? 'container' : 'host';

  function handleNewProject() {
    demo.say(`Opens New project on ${host.name}.`);
  }

  function handleRemove() {
    setConfirming(true);
  }

  function handleConfirm() {
    setConfirming(false);
    demo.remove(host);
  }

  function handleCloseAutoFocus(event: Event) {
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <IconButton label={`Actions for ${host.name}`}>
            <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
          </IconButton>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="end" sideOffset={4} collisionPadding={8} onCloseAutoFocus={handleCloseAutoFocus} className={MenuStyles.PANEL}>
            <DropdownMenu.Item onSelect={handleNewProject} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
              <FolderPlus size={15} aria-hidden="true" />
              New project
            </DropdownMenu.Item>
            {host.kind !== 'local' && (
              <DropdownMenu.Item onSelect={handleRemove} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
                <Trash size={15} aria-hidden="true" />
                Remove {kind}
              </DropdownMenu.Item>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Remove ${host.name}?`}
        description={
          host.projects.length
            ? `This removes ${host.name} from Floqix, with its projects and their sessions. Nothing on ${host.name} changes.`
            : `This removes ${host.name} from Floqix. Nothing on ${host.name} changes.`
        }
        confirmLabel="Remove"
        onConfirm={handleConfirm}
      />
    </>
  );
}
