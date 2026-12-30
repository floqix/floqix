import { useState } from 'react';
import { Tabs } from 'radix-ui';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { SkillInstructions } from '@/components/skills-page/components/skill-page/components/SkillInstructions';
import { InstructionSections } from '@/components/skills-page/lib/instructionSections';
import type { CopyFilter } from '../lib/copy-filter/copyFilter';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListThenPage } from './ListThenPage';
import { NoProjects } from './NoProjects';
import { ProjectsTable } from './ProjectsTable';
import { ResyncAllButton } from './ResyncAllButton';
import { SkillPageFrame } from './SkillPageFrame';
import { SyncMeter } from './SyncMeter';

// Option G: no side panel. A skill opens as a page of its own, whose Projects tab is a table of
// every project under a bar of how many are in each state, and whose Instructions tab is the
// SKILL.md that Read SKILL.md opens now.
export function TablePageDemo() {
  return (
    <DemoFrame hint="Click 4 out of sync under the bar to show only those. Try it with 24 projects too. Skills, or Escape, goes back to the list.">
      {(sync) => (
        <ListThenPage
          sync={sync}
          page={(skill, focusOnOpen, onBack) => (
            <SkillPageFrame key={skill.name} skill={skill.name} focusOnOpen={focusOnOpen} onBack={onBack}>
              <TablePage sync={sync} skill={skill} />
            </SkillPageFrame>
          )}
        />
      )}
    </DemoFrame>
  );
}

// What the page shows: the skill's name and what it's for, and its two tabs.
interface TablePageProps {
  sync: DemoSync;
  skill: DemoSkill;
}

function TablePage({ sync, skill }: TablePageProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
      <div className="centre-column @container flex flex-col gap-5 pt-3 pb-8">
        <header className="flex flex-col gap-1.5">
          <p className="text-small font-medium text-muted-foreground">Personal</p>
          <h1 className="text-heading wrap-anywhere text-foreground">{skill.name}</h1>
          <p className="text-reply text-muted-foreground">{skill.description}</p>
        </header>
        <Tabs.Root defaultValue="projects" className="flex flex-col gap-4">
          <Tabs.List aria-label="What the page shows" className={`w-fit grid-cols-2 ${TabStyles.LIST}`}>
            <Tabs.Trigger value="projects" className={`px-3 ${TabStyles.TAB}`}>
              Projects
            </Tabs.Trigger>
            <Tabs.Trigger value="instructions" className={`px-3 ${TabStyles.TAB}`}>
              Instructions
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="projects" className="outline-none">
            <ProjectsTab sync={sync} skill={skill.name} />
          </Tabs.Content>
          <Tabs.Content value="instructions" className="outline-none">
            <SkillInstructions sections={InstructionSections.of(SampleSkills.instructions(skill))} />
          </Tabs.Content>
        </Tabs.Root>
      </div>
    </div>
  );
}

// The Projects tab: the bar with its groups, the search and the button that resyncs all that need
// it, and the table, of the group picked and of what the search finds.
interface ProjectsTabProps {
  sync: DemoSync;
  skill: string;
}

function ProjectsTab({ sync, skill }: ProjectsTabProps) {
  const [filter, setFilter] = useState<CopyFilter>();
  const [query, setQuery] = useState('');
  const copies = sync.copiesOf(skill);
  // A group with nothing left in it, as once all of it is synced, shows every project again.
  const picked = filter && copies.some((copy) => filter.matches(copy)) ? filter : undefined;
  const shown = copies.filter((copy) => (picked?.matches(copy) ?? true) && copy.project.name.includes(query.trim().toLowerCase()));

  function handleClear() {
    setFilter(undefined);
    setQuery('');
  }

  if (copies.length === 0) return <NoProjects skill={skill} />;
  return (
    <section data-sync-area tabIndex={-1} aria-label="Projects" className="flex flex-col gap-2 outline-none">
      <SyncMeter copies={copies} picked={picked} onPick={setFilter} />
      <div className="flex min-h-7 flex-wrap items-center justify-end gap-1">
        <ToolbarSearch label="Search projects" query={query} onQueryChange={setQuery} />
        <ResyncAllButton sync={sync} skill={skill} main beside />
      </div>
      <ProjectsTable copies={shown} onResync={(project) => sync.resync(skill, [project])} />
      {shown.length === 0 && (
        <div className="flex flex-col items-center gap-1 py-8 text-center">
          <p className="text-control font-medium text-foreground">No projects match.</p>
          <button type="button" onClick={handleClear} className={PageButtons.QUIET_SM}>
            Clear search
          </button>
        </div>
      )}
    </section>
  );
}
