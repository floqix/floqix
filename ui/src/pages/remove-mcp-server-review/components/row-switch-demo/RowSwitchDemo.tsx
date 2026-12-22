import { useState } from 'react';
import { Trash } from '@mynaui/icons-react';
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
import { ServerSwitch } from './components/ServerSwitch';

// Option C: a switch on each row. Turned off, a server stays in the list, its name grey
// and its row saying Off, and Claude Code doesn't load it until it's turned on again. To
// be rid of a server in Claude Code's settings for good, Remove in its details asks first,
// as in A; a connector's Remove is greyed out, as only claude.ai removes it from your
// account. floqix's switch stays on, and neither turns off nor removes it.
export function RowSwitchDemo() {
  const list = DemoServerList.useDemoServerList();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [systemOpen, setSystemOpen] = useState(true);
  // The server whose Remove was clicked, and whether the popup asking about it is open.
  const [removing, setRemoving] = useState<McpServer | undefined>(undefined);
  const [confirming, setConfirming] = useState(false);

  const shown = [...list.servers(), ...(systemOpen ? [DemoServers.SYSTEM] : [])];
  const selected = shown.find((server) => McpServerLists.keyOf(server) === selectedKey);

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

  function handleStartOver() {
    list.startOver();
    setSelectedKey(null);
    setSystemOpen(true);
  }

  function actionsFor(server: McpServer) {
    if (server.scope === 'system') return <UnavailableRemoveButton why={RemovalWords.WHY_NOT_REMOVED} />;
    if (RemovalWords.blocks(server)) return <UnavailableRemoveButton why={RemovalWords.CONNECTOR_REMOVAL} />;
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
        hint="Turn servers off and on with their switches. For good, click github, then Remove in its details. floqix's switch can't be turned off."
        onStartOver={handleStartOver}
      />
      <DemoFrame
        attention={list.attention()}
        details={
          selected && (
            <DemoDetails
              key={McpServerLists.keyOf(selected)}
              server={selected}
              state={list.isOff(selected) ? RemovalWords.OFF_STATE : undefined}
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
              muted={list.isOff(server)}
              status={list.isOff(server) ? 'Off' : undefined}
              selected={McpServerLists.keyOf(server) === selectedKey}
              onSelect={() => handleSelect(server)}
            >
              <ServerSwitch name={server.name} on={!list.isOff(server)} onTurn={(on) => list.turn(server, on)} />
            </DemoRow>
          ))}
        </section>
        <DemoFold label={McpServerWords.systemServers(1)} what={RemovalWords.SYSTEM_WHAT} open={systemOpen} onOpenChange={setSystemOpen}>
          <DemoRow
            server={DemoServers.SYSTEM}
            selected={McpServerLists.keyOf(DemoServers.SYSTEM) === selectedKey}
            onSelect={() => handleSelect(DemoServers.SYSTEM)}
          >
            <ServerSwitch name={DemoServers.SYSTEM.name} on why={RemovalWords.WHY_NOT_OFF} />
          </DemoRow>
        </DemoFold>
      </DemoFrame>
      <RemoveDialog server={removing} open={confirming} onOpenChange={setConfirming} onConfirm={handleConfirmRemove} />
    </div>
  );
}
