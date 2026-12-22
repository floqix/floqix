import { useState } from 'react';
import { Trash, Undo } from '@mynaui/icons-react';
import type { McpServer } from '@/lib/bridge';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';
import { PageButtons } from '@/components/skills-page/pageButtons';
import { DemoBar } from '@/pages/remove-mcp-server-review/components/DemoBar';
import { DemoDetails } from '@/pages/remove-mcp-server-review/components/DemoDetails';
import { DemoFold } from '@/pages/remove-mcp-server-review/components/DemoFold';
import { DemoFrame } from '@/pages/remove-mcp-server-review/components/DemoFrame';
import { DemoRow } from '@/pages/remove-mcp-server-review/components/DemoRow';
import { RemoveDialog } from '@/pages/remove-mcp-server-review/components/RemoveDialog';
import { UnavailableRemoveButton } from '@/pages/remove-mcp-server-review/components/UnavailableRemoveButton';
import { DemoServerList } from '@/pages/remove-mcp-server-review/lib/demoServerList';
import { DemoServers } from '@/pages/remove-mcp-server-review/lib/demoServers';
import { RemovalWords } from '@/pages/remove-mcp-server-review/lib/removalWords';

// Option A: Remove in a server's details, beside Check again, as a skill's is, which asks
// first, saying what removing does for where the server comes from; floqix's is greyed
// out, and says why. A connector removed folds away under a line at the end of your
// servers, where its details have Put back.
export function DetailsRemoveDemo() {
  const list = DemoServerList.useDemoServerList();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [removedOpen, setRemovedOpen] = useState(false);
  const [systemOpen, setSystemOpen] = useState(true);
  // The server whose Remove was clicked, and whether the popup asking about it is open.
  const [removing, setRemoving] = useState<McpServer | undefined>(undefined);
  const [confirming, setConfirming] = useState(false);

  const removed = list.removedServers();
  const shown = [...list.servers(), ...(removedOpen ? removed : []), ...(systemOpen ? [DemoServers.SYSTEM] : [])];
  const selected = shown.find((server) => McpServerLists.keyOf(server) === selectedKey);
  const selectedRemoved = selected !== undefined && removed.includes(selected);

  function handleSelect(server: McpServer) {
    const key = McpServerLists.keyOf(server);
    setSelectedKey(key === selectedKey ? null : key);
  }

  function handleRemoveClick() {
    setRemoving(selected);
    setConfirming(true);
  }

  function handleConfirmRemove() {
    if (removing) list.remove(removing);
    setConfirming(false);
    setSelectedKey(null);
  }

  function handlePutBack() {
    if (selected) list.putBack(selected);
  }

  function handleStartOver() {
    list.startOver();
    setSelectedKey(null);
    setRemovedOpen(false);
    setSystemOpen(true);
  }

  function actionsFor(server: McpServer) {
    if (server.scope === 'system') return <UnavailableRemoveButton why={RemovalWords.WHY_NOT_REMOVED} />;
    if (selectedRemoved) {
      return (
        <button type="button" onClick={handlePutBack} className={PageButtons.SECONDARY_SM}>
          <Undo size={14} aria-hidden="true" />
          Put back
        </button>
      );
    }
    return (
      <button type="button" onClick={handleRemoveClick} className={PageButtons.QUIET_SM}>
        <Trash size={14} aria-hidden="true" />
        Remove
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click a server, then Remove in its details. Try claude.ai Gmail and github, which say different things, then floqix, whose Remove is greyed out."
        onStartOver={handleStartOver}
      />
      <DemoFrame
        attention={list.attention()}
        details={
          selected && (
            <DemoDetails
              key={McpServerLists.keyOf(selected)}
              server={selected}
              state={selectedRemoved ? RemovalWords.REMOVED_STATE : undefined}
              actions={actionsFor(selected)}
              onClose={() => setSelectedKey(null)}
            />
          )
        }
      >
        <section aria-label="Your MCP servers" className="flex flex-col gap-0.5">
          {list.servers().map((server) => (
            <DemoRow
              key={server.name}
              server={server}
              selected={McpServerLists.keyOf(server) === selectedKey}
              onSelect={() => handleSelect(server)}
            />
          ))}
        </section>
        {removed.length > 0 && (
          <DemoFold label={RemovalWords.removedServers(removed.length)} what={RemovalWords.REMOVED_WHAT} open={removedOpen} onOpenChange={setRemovedOpen}>
            {removed.map((server) => (
              <DemoRow
                key={server.name}
                server={server}
                muted
                status="Removed"
                selected={McpServerLists.keyOf(server) === selectedKey}
                onSelect={() => handleSelect(server)}
              />
            ))}
          </DemoFold>
        )}
        <DemoFold label={McpServerWords.systemServers(1)} what={RemovalWords.SYSTEM_WHAT} open={systemOpen} onOpenChange={setSystemOpen}>
          <DemoRow
            server={DemoServers.SYSTEM}
            selected={McpServerLists.keyOf(DemoServers.SYSTEM) === selectedKey}
            onSelect={() => handleSelect(DemoServers.SYSTEM)}
          />
        </DemoFold>
      </DemoFrame>
      <RemoveDialog server={removing} open={confirming} onOpenChange={setConfirming} onConfirm={handleConfirmRemove} />
    </div>
  );
}
