import type { DemoMcpServer } from '../lib/DemoMcpServer';
import { DemoWords } from '../lib/demoWords';
import { PickedItem, type Picked } from '../lib/pickedItem';
import { McpServerRow } from './McpServerRow';
import { SystemFold } from './SystemFold';

// The MCP servers in a demo, listed as the Skills page lists its skills: yours (servers),
// a row each, then the system MCP servers (systemServers) folded away under their line
// until you unfold them (systemOpen, said through onSystemOpenChange). A click on a row
// picks it (onPick), and the row of what's picked (picked) shows open.
interface ServerListProps {
  servers: DemoMcpServer[];
  systemServers: DemoMcpServer[];
  picked: Picked | null;
  systemOpen: boolean;
  onSystemOpenChange: (open: boolean) => void;
  onPick: (picked: Picked) => void;
}

export function ServerList({ servers, systemServers, picked, systemOpen, onSystemOpenChange, onPick }: ServerListProps) {
  return (
    <>
      {servers.length > 0 && (
        <section aria-label="Your MCP servers" className="flex flex-col gap-0.5">
          {servers.map((server) => (
            <McpServerRow key={server.name} server={server} selected={PickedItem.isServer(picked, server)} onSelect={() => onPick({ kind: 'server', server })} />
          ))}
        </section>
      )}
      {systemServers.length > 0 && (
        <SystemFold name="System MCP servers" label={DemoWords.systemServers(systemServers.length)} open={systemOpen} onOpenChange={onSystemOpenChange}>
          {systemServers.map((server) => (
            <McpServerRow key={server.name} server={server} selected={PickedItem.isServer(picked, server)} onSelect={() => onPick({ kind: 'server', server })} />
          ))}
        </SystemFold>
      )}
    </>
  );
}
