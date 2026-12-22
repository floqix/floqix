import { Copy, ExternalLink, Trash, Undo } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import type { McpServer } from '@/lib/bridge';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import { RemovalWords } from '@/pages/remove-mcp-server-review/lib/removalWords';

// The ⋯ on a server's row in option D, which shows while you point at the row, move to it
// with the keyboard, or have its menu open, and the menu it opens, by the server: for a
// connector on your claude.ai account, Manage on claude.ai, which would open claude.ai's
// Connectors page in the browser and does nothing here, then Remove; for one in Claude
// Code's settings, Copy command or Copy address, then Remove; for a removed
// connector (removed), Put back (onPutBack); and for the server that comes with Floqix,
// Remove greyed out, with why under it. Remove calls onRemove, which asks first.
//
// Its look is a project's ⋯ menu's (ProjectMenu), opening under the ⋯, lined up with its
// right edge.
interface ServerMenuProps {
  server: McpServer;
  removed?: boolean;
  onRemove?: () => void;
  onPutBack?: () => void;
}

export function ServerMenu({ server, removed = false, onRemove, onPutBack }: ServerMenuProps) {
  const connector = RemovalWords.blocks(server);
  const system = server.scope === 'system';

  function handleCopy() {
    navigator.clipboard.writeText(server.runs).catch((error: unknown) => console.error("Couldn't copy:", error));
  }

  function handleManage() {
    // In the app, this would open claude.ai's Connectors page in the browser.
  }

  function handleRemove() {
    onRemove?.();
  }

  function handlePutBack() {
    onPutBack?.();
  }

  return (
    <span className="flex opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <IconButton label={`MCP server actions for ${server.name}`}>
            <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
          </IconButton>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="bottom"
            align="end"
            sideOffset={4}
            collisionPadding={8}
            className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
          >
            {removed && (
              <DropdownMenu.Item onSelect={handlePutBack} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                <Undo size={15} aria-hidden="true" />
                <span className="min-w-0 truncate">Put back</span>
              </DropdownMenu.Item>
            )}
            {!removed && system && (
              <DropdownMenu.Item disabled className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[disabled]:opacity-60`}>
                <Trash size={15} aria-hidden="true" />
                <span className="flex min-w-0 flex-col">
                  <span>Remove</span>
                  <span className="text-caption">{RemovalWords.WHY_NOT_REMOVED}</span>
                </span>
              </DropdownMenu.Item>
            )}
            {!removed && !system && (
              <>
                {connector ? (
                  <DropdownMenu.Item onSelect={handleManage} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                    <ExternalLink size={15} aria-hidden="true" />
                    <span className="min-w-0 truncate">Manage on claude.ai</span>
                  </DropdownMenu.Item>
                ) : (
                  <DropdownMenu.Item onSelect={handleCopy} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                    <Copy size={15} aria-hidden="true" />
                    <span className="min-w-0 truncate">{server.transport === 'stdio' ? 'Copy command' : 'Copy address'}</span>
                  </DropdownMenu.Item>
                )}
                <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
                <DropdownMenu.Item onSelect={handleRemove} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
                  <Trash size={15} aria-hidden="true" />
                  <span className="min-w-0 truncate">Remove…</span>
                </DropdownMenu.Item>
              </>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </span>
  );
}
