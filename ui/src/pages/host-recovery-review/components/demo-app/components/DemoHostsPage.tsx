import type { ReactNode } from 'react';
import { Box, FolderPlus, Monitor, Servers, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import type { DemoHost } from '../../../lib/demoHost';
import { DemoSessionList } from '../../../lib/demoSessionList';
import { DemoStatus } from '../../../lib/demoStatus';
import { DemoWords } from '../../../lib/demoWords';

const ICON_SIZE = 16;

// The Hosts page in a demo: its table, with the local machine and one host of each kind, of
// which the demo's (host) has failed. Its row has the option's fix beside the status
// (statusFix), and its ⋮ the rows the option adds (menuRows), over those the menu has today,
// which do nothing here. Under the table goes a line of the option's (note).
interface DemoHostsPageProps {
  host: DemoHost;
  statusFix?: ReactNode;
  menuRows?: ReactNode;
  note?: ReactNode;
}

export function DemoHostsPage({ host, statusFix, menuRows, note }: DemoHostsPageProps) {
  const failed = host.words;
  const { words, dot } = DemoStatus.of(host);
  const wrong = host.problem() !== undefined || host.activity() !== undefined;
  const sessions = host
    .sessions()
    .all()
    .map((session) => {
      const { state } = DemoSessionList.turnOf(session);
      return { id: session.id, title: session.title, projectId: 1, working: state === 'working', failed: state === 'stopped', unseen: session.unread };
    });

  return (
    <section aria-label="Hosts" className="@container flex h-[500px] min-w-70 flex-1 flex-col overflow-y-auto px-4 pt-4 pb-3">
      <h4 className="text-subtitle text-foreground">Hosts</h4>
      <p className="text-control text-muted-foreground">{wrong ? `4 hosts · 1 ${words.toLowerCase()}` : '4 hosts'}</p>
      <table className="mt-2 w-full table-fixed border-collapse text-left">
        <colgroup>
          <col />
          <col className="w-46 @max-md:w-40" />
          <col className="w-24 @max-lg:w-0" />
          <col className="w-8" />
        </colgroup>
        <thead>
          <tr className="h-9 border-b border-border text-small text-muted-foreground">
            <th className="pl-1.5 font-normal">Name</th>
            <th className="pl-1.5 font-normal">Status</th>
            <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
            <th className="font-normal">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="h-13 border-b border-divider">
            <NameCell icon={<Monitor size={ICON_SIZE} aria-hidden="true" />} name="Local machine" where="Your local machine" />
            <StatusCell words="Connected" dot="bg-success" />
            <td className="overflow-hidden pl-1.5 text-small text-passive @max-lg:invisible">2</td>
            <td />
          </tr>
          {[DemoWords.of('local'), DemoWords.of('container'), DemoWords.of('ssh')].map((each) => (
            <tr key={each.name} className="h-13 border-b border-divider hover:bg-interactive-hover">
              <NameCell
                icon={each.noun === 'host' ? <Servers size={ICON_SIZE} aria-hidden="true" /> : <Box size={ICON_SIZE} aria-hidden="true" />}
                name={each.name}
                where={each.where}
              />
              {each === failed ? (
                <StatusCell words={words} dot={dot}>
                  {statusFix}
                </StatusCell>
              ) : (
                <StatusCell words="Connected" dot="bg-success" />
              )}
              <td className="overflow-hidden pl-1.5 @max-lg:invisible">
                {each !== failed && <span className="text-small text-passive">1</span>}
                {each === failed && (host.isOffline() ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={sessions} />)}
              </td>
              <td>{each === failed && <DemoHostMenu host={host}>{menuRows}</DemoHostMenu>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {note}
    </section>
  );
}

// A host's icon, and its name over its kind and address, as the Hosts page has them.
interface NameCellProps {
  icon: ReactNode;
  name: string;
  where: string;
}

function NameCell({ icon, name, where }: NameCellProps) {
  return (
    <td className="pr-3 pl-1.5">
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 text-muted-foreground">{icon}</span>
        <span className="flex min-w-0 flex-col items-start">
          <span className="max-w-full truncate text-control font-medium text-foreground">{name}</span>
          <span className="max-w-full truncate text-caption text-muted-foreground">{where}</span>
        </span>
      </span>
    </td>
  );
}

// Whether Claude can work there (words, after a dot in its colour), and what puts it right.
interface StatusCellProps {
  words: string;
  dot: string;
  children?: ReactNode;
}

function StatusCell({ words, dot, children }: StatusCellProps) {
  return (
    <td className="pl-1.5">
      <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
        <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
        <span role="status" className="truncate">
          {words}
        </span>
        {children}
      </span>
    </td>
  );
}

// The ⋮ at the end of the host's row: the rows the option adds (children), between the ones it
// has today, which are light grey here, as they're no part of this.
interface DemoHostMenuProps {
  host: DemoHost;
  children?: ReactNode;
}

function DemoHostMenu({ host, children }: DemoHostMenuProps) {
  // The choice may have moved focus to a dialog by the time the menu has gone.
  function handleCloseAutoFocus(event: Event) {
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`Actions for ${host.words.name}`}>
          <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={8}
          onCloseAutoFocus={handleCloseAutoFocus}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <DropdownMenu.Item disabled className={`${MenuStyles.ROW} ${MenuStyles.ROW_UNAVAILABLE}`}>
            <FolderPlus size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">New project</span>
          </DropdownMenu.Item>
          {children}
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item disabled className={`${MenuStyles.ROW} ${MenuStyles.ROW_UNAVAILABLE}`}>
            <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Remove {host.words.noun}</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
