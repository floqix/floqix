import { useState } from 'react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import type { McpServer, McpServerChange } from '@/lib/bridge';
import { McpServerWords } from '@/components/skills-page/lib/mcp-server-words/mcpServerWords';

// The dialog that asks before an MCP server (server) is removed from Claude Code, while
// open, as a skill's Remove asks: what removing it does, which depends on where it comes
// from (see McpServerWords.removalOutcome), with Cancel and a red Remove. Remove has it
// removed (onRemove), and while that's under way, it says Removing… and won't close; once
// it's done, it closes (onOpenChange), or, when it couldn't be, says why in red and stays
// open.
//
// It's the app's ConfirmDialog.
interface RemoveMcpServerDialogProps {
  server?: McpServer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (server: McpServer) => Promise<McpServerChange>;
}

export function RemoveMcpServerDialog({ server, open, onOpenChange, onRemove }: RemoveMcpServerDialogProps) {
  const [busy, setBusy] = useState(false);
  // Why removing the server couldn't be done, once that's known.
  const [problem, setProblem] = useState<string>();

  async function remove(removing: McpServer) {
    setBusy(true);
    setProblem(undefined);
    const change = await onRemove(removing);
    setBusy(false);
    if (change.problem) setProblem(change.problem);
    else onOpenChange(false);
  }

  function handleConfirm() {
    if (!server || busy) return;
    remove(server).catch((error: unknown) => console.error("Couldn't remove the MCP server:", error));
  }

  function handleOpenChange(next: boolean) {
    if (!next) setProblem(undefined);
    onOpenChange(next);
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={server ? McpServerWords.removalQuestion(server) : 'Remove this MCP server?'}
      description={server ? McpServerWords.removalOutcome(server) : undefined}
      confirmLabel={busy ? 'Removing…' : 'Remove'}
      onConfirm={handleConfirm}
      busy={busy}
      busyLabel="Removing…"
      error={problem}
    />
  );
}
