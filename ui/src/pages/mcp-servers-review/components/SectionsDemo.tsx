import { useState } from 'react';
import { DemoCatalog } from '../lib/demoCatalog';
import { PickedItem, type Picked } from '../lib/pickedItem';
import { DemoPage } from './DemoPage';
import { DemoSearch } from './DemoSearch';
import { KindSection } from './KindSection';
import { NoMatch } from './NoMatch';
import { PickedDetails } from './PickedDetails';
import { ServerList } from './ServerList';
import { SkillList } from './SkillList';

// Option B: one page with a section for each kind, Skills and then MCP servers, each
// with its own Add, yours first and what comes with Floqix folded away at its end. One
// search, at the title, finds both, and a section it finds nothing in goes.
export function SectionsDemo() {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Picked | null>(null);
  const [systemSkillsOpen, setSystemSkillsOpen] = useState(false);
  const [systemServersOpen, setSystemServersOpen] = useState(false);

  const { skills, systemSkills, servers, systemServers } = DemoCatalog.matching(query);
  // What comes with Floqix shows only while it's unfolded.
  const shown = PickedItem.shown(
    picked,
    [...skills, ...(systemSkillsOpen ? systemSkills : [])],
    [...servers, ...(systemServersOpen ? systemServers : [])],
  );
  const anySkills = skills.length > 0 || systemSkills.length > 0;
  const anyServers = servers.length > 0 || systemServers.length > 0;

  function handlePick(next: Picked) {
    setPicked(PickedItem.after(shown, next));
  }

  function handleClose() {
    setPicked(null);
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <DemoPage
      subtitle="Skills and MCP servers Claude has, from this computer, your claude.ai account and Floqix."
      toolbar={<DemoSearch label="Search skills and MCP servers" query={query} onQueryChange={setQuery} />}
      details={shown && <PickedDetails picked={shown} onClose={handleClose} />}
    >
      {anySkills && (
        <KindSection title="Skills" add="Add skills">
          <SkillList
            skills={skills}
            systemSkills={systemSkills}
            picked={shown}
            systemOpen={systemSkillsOpen}
            onSystemOpenChange={setSystemSkillsOpen}
            onPick={handlePick}
          />
        </KindSection>
      )}
      {anyServers && (
        <KindSection title="MCP servers" add="Add MCP server">
          <ServerList
            servers={servers}
            systemServers={systemServers}
            picked={shown}
            systemOpen={systemServersOpen}
            onSystemOpenChange={setSystemServersOpen}
            onPick={handlePick}
          />
        </KindSection>
      )}
      {query.trim() !== '' && !anySkills && !anyServers && (
        <NoMatch message="No skills or MCP servers match." onClear={handleClearSearch} />
      )}
    </DemoPage>
  );
}
