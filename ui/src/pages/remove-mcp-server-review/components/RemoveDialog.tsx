import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import type { McpServer } from '@/lib/bridge';
import { RemovalWords } from '@/pages/remove-mcp-server-review/lib/removalWords';

// The popup that asks before an MCP server (server) is removed, while open, saying what
// removing it does, which depends on where it comes from (see RemovalWords). Its red Remove
// calls onConfirm; Cancel, the ✕, Escape or a click outside close it through
// onOpenChange(false).
interface RemoveDialogProps {
  server: McpServer | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function RemoveDialog({ server, open, onOpenChange, onConfirm }: RemoveDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={server ? RemovalWords.question(server) : 'Remove this MCP server?'}
      description={server ? RemovalWords.outcome(server) : undefined}
      confirmLabel="Remove"
      onConfirm={onConfirm}
    />
  );
}
