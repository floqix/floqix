import { useState } from 'react';
import { Undo } from '@mynaui/icons-react';
import type { McpServer } from '@/lib/bridge';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';
import { PageButtons } from '@/components/skills-page/pageButtons';
import { DemoBar } from '@/pages/remove-mcp-server-review/components/DemoBar';
import { DemoDetails } from '@/pages/remove-mcp-server-review/components/DemoDetails';
import { DemoFold } from '@/pages/remove-mcp-server-review/components/DemoFold';
import { DemoFrame } from '@/pages/remove-mcp-server-review/components/DemoFrame';
import { DemoRow } from '@/pages/remove-mcp-server-review/components/DemoRow';
import { DemoServerList } from '@/pages/remove-mcp-server-review/lib/demoServerList';
import { DemoServers } from '@/pages/remove-mcp-server-review/lib/demoServers';
import { RemovalWords } from '@/pages/remove-mcp-server-review/lib/removalWords';
import { RowTrashButton } from './components/RowTrashButton';
import { UndoBar } from './components/UndoBar';

// Option B: a trash on each of your servers' rows, in place of what the row says while you
// point at it, which removes the server at once, with no popup, and a bar at the foot of the
// list that says so, with Undo, for 8 seconds. floqix's row has none. A connector removed
// folds away under a line at the end of your servers, where its details have Put back.
export function RowTrashDemo() {
  const list = DemoServerList.useDemoServerList();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [removedOpen, setRemovedOpen] = useState(false);
  const [systemOpen, setSystemOpen] = useState(true);

  const removed = list.removedServers();
  const undoable = list.undoable();
  const shown = [...list.servers(), ...(removedOpen ? removed : []), ...(systemOpen ? [DemoServers.SYSTEM] : [])];
  const selected = shown.find((server) => McpServerLists.keyOf(server) === selectedKey);
  const selectedRemoved = selected !== undefined && removed.includes(selected);

  function handleSelect(server: McpServer) {
    const key = McpServerLists.keyOf(server);
    setSelectedKey(key === selectedKey ? null : key);
  }

  function handleRemove(server: McpServer) {
    list.remove(server);
    if (McpServerLists.keyOf(server) === selectedKey) setSelectedKey(null);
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

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Point at one of your servers and click its trash: it goes at once, and Undo at the foot brings it back for 8 seconds. floqix's row has no trash."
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
              actions={
                selectedRemoved && (
                  <button type="button" onClick={handlePutBack} className={PageButtons.SECONDARY_SM}>
                    <Undo size={14} aria-hidden="true" />
                    Put back
                  </button>
                )
              }
              onClose={() => setSelectedKey(null)}
            />
          )
        }
        foot={undoable && <UndoBar key={undoable.name} message={RemovalWords.removed(undoable)} onUndo={list.undo} />}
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
              <RowTrashButton name={server.name} onRemove={() => handleRemove(server)} />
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
    </div>
  );
}
