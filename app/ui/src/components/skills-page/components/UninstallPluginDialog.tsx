import { useState } from 'react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import type { Plugin, PluginChange } from '@/lib/bridge';
import { PluginWords } from '@/components/skills-page/lib/plugin-words/pluginWords';

// The dialog that asks before a plugin (plugin) is uninstalled from Claude Code, while
// open, as an MCP server's Remove asks (see RemoveMcpServerDialog): what uninstalling it
// does, with Cancel and a red Uninstall. Uninstall has it uninstalled (onUninstall), and
// while that's under way, it says Uninstalling… and won't close; once it's done, it closes
// (onOpenChange), or, when it couldn't be, says why in red and stays open.
//
// It's the app's ConfirmDialog.
interface UninstallPluginDialogProps {
  plugin?: Plugin;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUninstall: (plugin: Plugin) => Promise<PluginChange>;
}

export function UninstallPluginDialog({ plugin, open, onOpenChange, onUninstall }: UninstallPluginDialogProps) {
  const [busy, setBusy] = useState(false);
  // Why uninstalling the plugin couldn't be done, once that's known.
  const [problem, setProblem] = useState<string>();

  async function uninstall(uninstalling: Plugin) {
    setBusy(true);
    setProblem(undefined);
    const change = await onUninstall(uninstalling);
    setBusy(false);
    if (change.problem) setProblem(change.problem);
    else onOpenChange(false);
  }

  function handleConfirm() {
    if (!plugin || busy) return;
    uninstall(plugin).catch((error: unknown) => console.error("Couldn't uninstall the plugin:", error));
  }

  function handleOpenChange(next: boolean) {
    if (!next) setProblem(undefined);
    onOpenChange(next);
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={plugin ? PluginWords.uninstallQuestion(plugin) : 'Uninstall this plugin?'}
      description={plugin ? PluginWords.uninstallOutcome(plugin) : undefined}
      confirmLabel={busy ? 'Uninstalling…' : 'Uninstall'}
      onConfirm={handleConfirm}
      busy={busy}
      busyLabel="Uninstalling…"
      error={problem}
    />
  );
}
