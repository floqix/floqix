import { useState } from 'react';
import type { Skill } from '@/lib/bridge';
import type { DemoMcpServer } from '../lib/DemoMcpServer';
import { DemoCatalog } from '../lib/demoCatalog';
import { DemoWords } from '../lib/demoWords';
import { PickedItem, type Picked } from '../lib/pickedItem';
import { AddMenu } from './AddMenu';
import { DemoPage } from './DemoPage';
import { DemoSearch } from './DemoSearch';
import { ItemRow } from './ItemRow';
import { KindFilter, type Kind } from './KindFilter';
import { McpServerRow } from './McpServerRow';
import { NoMatch } from './NoMatch';
import { PickedDetails } from './PickedDetails';
import { SystemFold } from './SystemFold';

// Option C: one list of both kinds, by name, each row with the mark of its kind before
// it, and buttons over it that narrow it to one kind. What comes with Floqix, skills and
// MCP servers alike, is folded away under one line at its end. One Add opens a menu of
// what to add.
export function OneListDemo() {
  const [kind, setKind] = useState<Kind>('all');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Picked | null>(null);
  const [systemOpen, setSystemOpen] = useState(false);

  const found = DemoCatalog.matching(query);
  const skills = kind === 'servers' ? [] : found.skills;
  const systemSkills = kind === 'servers' ? [] : found.systemSkills;
  const servers = kind === 'skills' ? [] : found.servers;
  const systemServers = kind === 'skills' ? [] : found.systemServers;
  const items = PickedItem.byName(skills, servers);
  const systemItems = PickedItem.byName(systemSkills, systemServers);
  // What comes with Floqix shows only while it's unfolded.
  const shown = PickedItem.shown(
    picked,
    [...skills, ...(systemOpen ? systemSkills : [])],
    [...servers, ...(systemOpen ? systemServers : [])],
  );
  const counts = {
    all: DemoCatalog.SKILLS.length + DemoCatalog.SERVERS.length,
    skills: DemoCatalog.SKILLS.length,
    servers: DemoCatalog.SERVERS.length,
  };

  function handlePick(next: Picked) {
    setPicked(PickedItem.after(shown, next));
  }

  function handleClose() {
    setPicked(null);
  }

  function handleClearSearch() {
    setQuery('');
  }

  // The row of a skill or a server, with the mark of its kind.
  function rowOf(item: Picked) {
    return item.kind === 'skill' ? skillRow(item.skill) : serverRow(item.server);
  }

  function skillRow(skill: Skill) {
    return (
      <ItemRow
        key={skill.path}
        name={skill.name}
        line={skill.description}
        kind="skill"
        selected={PickedItem.isSkill(shown, skill)}
        onSelect={() => handlePick({ kind: 'skill', skill })}
      />
    );
  }

  function serverRow(server: DemoMcpServer) {
    return (
      <McpServerRow
        key={server.name}
        server={server}
        marked
        selected={PickedItem.isServer(shown, server)}
        onSelect={() => handlePick({ kind: 'server', server })}
      />
    );
  }

  return (
    <DemoPage
      subtitle="Skills and MCP servers Claude has, from this computer, your claude.ai account and Floqix."
      toolbar={
        <>
          <DemoSearch label="Search skills and MCP servers" query={query} onQueryChange={setQuery} />
          <AddMenu />
        </>
      }
      details={shown && <PickedDetails picked={shown} onClose={handleClose} />}
    >
      <div className="flex flex-col gap-3">
        <KindFilter kind={kind} counts={counts} onKindChange={setKind} />
        {items.length > 0 && (
          <section aria-label="Yours" className="flex flex-col gap-0.5">
            {items.map(rowOf)}
          </section>
        )}
      </div>
      {systemItems.length > 0 && (
        <SystemFold
          name="What comes with Floqix"
          label={DemoWords.systemBoth(systemSkills.length, systemServers.length)}
          open={systemOpen}
          onOpenChange={setSystemOpen}
        >
          {systemItems.map(rowOf)}
        </SystemFold>
      )}
      {query.trim() !== '' && items.length === 0 && systemItems.length === 0 && (
        <NoMatch message="Nothing matches." onClear={handleClearSearch} />
      )}
    </DemoPage>
  );
}
