import { useState } from 'react';
import type { McpServer } from '@/lib/bridge';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';
import { DemoBar } from '@/pages/remove-mcp-server-review/components/DemoBar';
import { DemoDetails } from '@/pages/remove-mcp-server-review/components/DemoDetails';
import { DemoFold } from '@/pages/remove-mcp-server-review/components/DemoFold';
import { DemoFrame } from '@/pages/remove-mcp-server-review/components/DemoFrame';
import { DemoRow } from '@/pages/remove-mcp-server-review/components/DemoRow';
import { RemoveDialog } from '@/pages/remove-mcp-server-review/components/RemoveDialog';
import { DemoServerList } from '@/pages/remove-mcp-server-review/lib/demoServerList';
import { DemoServers } from '@/pages/remove-mcp-server-review/lib/demoServers';
import { RemovalWords } from '@/pages/remove-mcp-server-review/lib/removalWords';
import { ServerMenu } from './components/ServerMenu';

// Option D: a ⋯ on each row, in place of what the row says while you point at it, whose
// menu has what you can do with the server: for a connector, Manage on claude.ai and Remove
// from Claude Code; for one in Claude Code's settings, Copy and Remove. Remove asks first,
// as in A. floqix's menu has Remove greyed out, saying why. A connector removed folds away
// under a line at the end of your servers, where its menu has Put back.
export function RowMenuDemo() {
  const list = DemoServerList.useDemoServerList();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [removedOpen, setRemovedOpen] = useState(false);
  const [systemOpen, setSystemOpen] = useState(true);
  // The server whose Remove was chosen, and whether the popup asking about it is open.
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

  function handleRemove(server: McpServer) {
    setRemoving(server);
    setConfirming(true);
  }

  function handleConfirmRemove() {
    if (removing) list.remove(removing);
    if (removing && McpServerLists.keyOf(removing) === selectedKey) setSelectedKey(null);
    setConfirming(false);
  }

  function handleStartOver() {
    list.startOver();
    setSelectedKey(null);
    setRemovedOpen(false);
    setSystemOpen(true);
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Point at a server and open its ⋯. Manage on claude.ai would open your browser, so here it does nothing. floqix's menu can't remove it."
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
              swap
              selected={McpServerLists.keyOf(server) === selectedKey}
              onSelect={() => handleSelect(server)}
            >
              <ServerMenu server={server} onRemove={() => handleRemove(server)} />
            </DemoRow>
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
                swap
                selected={McpServerLists.keyOf(server) === selectedKey}
                onSelect={() => handleSelect(server)}
              >
                <ServerMenu server={server} removed onPutBack={() => list.putBack(server)} />
              </DemoRow>
            ))}
          </DemoFold>
        )}
        <DemoFold label={McpServerWords.systemServers(1)} what={RemovalWords.SYSTEM_WHAT} open={systemOpen} onOpenChange={setSystemOpen}>
          <DemoRow
            server={DemoServers.SYSTEM}
            swap
            selected={McpServerLists.keyOf(DemoServers.SYSTEM) === selectedKey}
            onSelect={() => handleSelect(DemoServers.SYSTEM)}
          >
            <ServerMenu server={DemoServers.SYSTEM} />
          </DemoRow>
        </DemoFold>
      </DemoFrame>
      <RemoveDialog server={removing} open={confirming} onOpenChange={setConfirming} onConfirm={handleConfirmRemove} />
    </div>
  );
}
