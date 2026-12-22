import type { ReactNode } from 'react';
import type { McpServer, McpServerStatus } from '@/lib/bridge';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';

// The colour of what a row says at its right, by the server's state, as on the page's rows
// (McpServerRow). Kept whole for Tailwind to find.
const STATUS_TONES: Record<McpServerStatus, string> = {
  connected: 'text-passive',
  'needs-sign-in': 'font-medium text-warning',
  failed: 'font-medium text-destructive',
  connecting: 'text-passive',
  off: 'text-passive',
};

// An MCP server's row in a demo, drawn as the page's are (McpServerRow): its name, what it
// runs or is for under it, and at its right how many tools it gives Claude or what stops
// it, or what the demo says of it instead (status), such as Removed, in light grey. While
// it's turned off or removed (muted), its name is grey too. A click anywhere on it but its
// control opens its details, or closes them while they're open (selected), through
// onSelect.
//
// What an option adds to the row (children), such as a switch, sits at its right, after
// what it says; or with swap, in the same place, for a control that shows only while you
// point at the row or move into it with the keyboard, such as a trash, as what the row says
// fades out over 150ms. The control sits over the rest of the row, so a click on it is its
// own.
//
// Its look is McpServerRow's.
interface DemoRowProps {
  server: McpServer;
  selected: boolean;
  muted?: boolean;
  status?: string;
  swap?: boolean;
  onSelect: () => void;
  children?: ReactNode;
}

export function DemoRow({ server, selected, muted = false, status, swap = false, onSelect, children }: DemoRowProps) {
  function handleClick() {
    onSelect();
  }

  const says = (
    <span
      className={[
        'pointer-events-none text-caption tabular-nums',
        status ? 'text-passive' : STATUS_TONES[server.status],
        swap
          ? 'col-start-1 row-start-1 transition-opacity duration-150 group-hover/row:opacity-0 group-has-[:focus-visible]/row:opacity-0 group-has-[[data-state=open]]/row:opacity-0'
          : '',
      ].join(' ')}
    >
      {status ?? McpServerWords.status(server)}
    </span>
  );

  return (
    <div
      className={[
        'group/row relative flex min-w-0 items-center gap-3 rounded-md px-2 py-2.5',
        selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover has-[:focus-visible]:bg-interactive-hover',
      ].join(' ')}
    >
      <button
        type="button"
        aria-expanded={selected}
        aria-label={server.name}
        onClick={handleClick}
        className="absolute inset-0 cursor-pointer rounded-md outline-none"
      />
      <div className="pointer-events-none min-w-0 flex-1">
        <p className={`truncate text-control font-medium ${muted ? 'text-muted-foreground' : 'text-foreground'}`}>{server.name}</p>
        <p className="truncate text-caption text-muted-foreground">{McpServerWords.line(server)}</p>
      </div>
      {swap ? (
        <div className="relative grid shrink-0 items-center justify-items-end">
          {says}
          {children && <div className="col-start-1 row-start-1">{children}</div>}
        </div>
      ) : (
        <div className="relative flex shrink-0 items-center gap-3">
          {says}
          {children}
        </div>
      )}
    </div>
  );
}
