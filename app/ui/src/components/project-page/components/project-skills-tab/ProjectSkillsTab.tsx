import { useRef, useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ProjectCopies } from '@/components/skills-page/lib/project-copies/projectCopies';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';
import { McpServerWords } from '@/components/skills-page/lib/mcp-server-words/mcpServerWords';
import { PluginLists } from '@/components/skills-page/lib/pluginLists';
import { PluginWords } from '@/components/skills-page/lib/plugin-words/pluginWords';
import { SkillLists } from '@/components/skills-page/lib/skillLists';
import { SyncWords } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/syncWords';
import { WindowFocus } from '@/components/skills-page/lib/windowFocus';
import type { Host, Project } from '@/lib/bridge';
import { CustomizationStore } from '@/lib/customization-store/customizationStore';
import { ReadCustomizations } from '@/lib/customization-store/readCustomizations';
import { ProjectSwitches } from '@/lib/projectSwitches';
import { HostStatuses } from '@/services/hostStatuses';
import { HostVersions } from '@/services/host-versions/hostVersions';
import { NoSkills } from './components/NoSkills';
import { ProjectNotes } from './components/ProjectNotes';
import { SearchField } from './components/SearchField';
import { SwitchRow } from './components/SwitchRow';
import { SwitchSection } from './components/SwitchSection';
import { LastAnswers } from './lib/lastAnswers';
import { ProjectSkillsWords } from './lib/projectSkillsWords';
import type { SwitchableCustomization } from './lib/SwitchableCustomization';
import { SwitchableCustomizations } from './lib/switchableCustomizations';

// The Skills tab of a project's page (project, on host unless that's the local machine), as the user
// picked in a design review: a switch for each of your skills, MCP servers and plugins, which gives
// it to Claude in the project's sessions, or takes it away, at once (onTurn, with its ID), with
// nothing to save. Each kind is a section, with how many of it are on (SwitchSection), under a search
// over all of them (SearchField). While something is on, its row says how its copy in the project's
// .floqix folder is, and resyncs it (see ProjectCopies), as its own page does for every project.
//
// The skills are read as the page opens and as you come back to the window, and claude is asked for
// the plugins then too, and for the MCP servers as the page opens, which takes a few seconds. Until
// they're known, those known last are listed (LastAnswers), or that claude is being asked. With no
// skills yet, the tab says where to add some (NoSkills, onOpenSkills). Under it all are what Claude
// has there besides these, and that the host is offline (ProjectNotes). On a host whose host server
// has to be updated before Claude there has any of them, the line over the switches says that instead
// of what turning one on does.
//
// Its look: 20px between its parts, the line at its top in 13px grey.
interface ProjectSkillsTabProps {
  project: Project;
  host?: Host;
  onTurn: (id: string, on: boolean) => void;
  onOpenSkills: () => void;
}

export function ProjectSkillsTab({ project, host, onTurn, onOpenSkills }: ProjectSkillsTabProps) {
  const lists = SkillLists.useSkillLists();
  const mcp = McpServerLists.useMcpServerLists();
  const plugins = PluginLists.usePluginLists();
  const statuses = HostStatuses.useHostStatuses();
  const versions = HostVersions.useHostVersions();
  const customizations = CustomizationStore.useCustomizationStore(project).state();
  const skills = LastAnswers.useSkills(lists.skills());
  const servers = LastAnswers.useMcpServers(mcp.servers());
  const installed = LastAnswers.usePlugins(plugins.yours());
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  // What the last resync came to, in words, for screen readers.
  const [result, setResult] = useState('');

  const switches = new ProjectSwitches(project.customizationsOff);
  const yourSkills = SwitchableCustomizations.ofSkills(skills ?? []);
  const yourServers = SwitchableCustomizations.ofMcpServers(servers ?? []);
  const yourPlugins = SwitchableCustomizations.ofPlugins(installed ?? []);
  const all = [...yourSkills, ...yourServers, ...yourPlugins];
  const searching = query.trim() !== '';
  const found = SwitchableCustomizations.matching(all, query);

  const copiedIds = all.filter(({ isCopied, isAvailable }) => isCopied && isAvailable).map(({ id }) => id);
  const copies = ProjectCopies.useProjectCopies(window.skills, copiedIds, { projects: [project], hosts: host ? [host] : [], statusOf: (id) => statuses.statusOf(id) });
  // What the copies are compared with is read again first, as checking them waits for claude to have
  // said which plugins it has once it's being asked.
  WindowFocus.useWindowFocus(lists.readAgain);
  WindowFocus.useWindowFocus(plugins.check);
  WindowFocus.useWindowFocus(copies.checkAgain);

  function handleTurn({ id }: SwitchableCustomization, on: boolean) {
    onTurn(id, on);
  }

  async function handleResync({ id, name }: SwitchableCustomization) {
    setResult('');
    setResult(SyncWords.result(name, await copies.resync(id, [project.id])));
  }

  // The button goes with the words it clears, so the search takes the cursor.
  function handleClearSearch() {
    setQuery('');
    searchRef.current?.focus();
  }

  function handleOpenSkills() {
    onOpenSkills();
  }

  // A kind's section (title), with those of it that you have (list), or what stands in place of them
  // (said), or nothing when there's neither, or nothing in it that the search finds.
  function section(title: string, list: SwitchableCustomization[], said?: string) {
    const shown = list.filter((item) => found.includes(item));
    if (shown.length === 0 && (searching || !said)) return null;
    return (
      <SwitchSection title={title} count={ProjectSkillsWords.on(list, switches)} said={said}>
        {shown.map((item) => {
          const on = item.isAvailable && switches.isOn(item.id);
          const [copy] = on && item.isCopied ? copies.of(item.id) : [];
          return <SwitchRow key={item.id} item={item} on={on} copy={copy} onTurn={(turnedOn) => handleTurn(item, turnedOn)} onResync={() => handleResync(item)} />;
        })}
      </SwitchSection>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {all.length > 0 && (
        <p className="text-control text-pretty wrap-anywhere text-muted-foreground">
          {host && versions.isBeforeCopies(host.id) ? ProjectSkillsWords.outdated(host) : ProjectSkillsWords.WHAT_ON_DOES}
        </p>
      )}
      {(all.length > 1 || searching) && (
        <SearchField ref={searchRef} label={ProjectSkillsWords.search(yourSkills.length, yourServers.length, yourPlugins.length)} query={query} onQueryChange={setQuery} />
      )}
      {!searching && skills?.length === 0 && <NoSkills onOpenSkills={handleOpenSkills} />}
      {section('Skills', yourSkills)}
      {section('MCP servers', yourServers, mcp.problem() ?? (servers ? undefined : McpServerWords.ASKING))}
      {section('Plugins', yourPlugins, plugins.problem() ?? (installed ? undefined : PluginWords.ASKING))}
      {searching && found.length === 0 && (
        <div className="flex flex-col items-center gap-1 py-12 text-center">
          <p className="text-control font-medium text-foreground">Nothing matches.</p>
          <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
            Clear search
          </button>
        </div>
      )}
      <ProjectNotes
        offlineHost={host && statuses.statusOf(host.id) === 'offline' ? host.name : undefined}
        own={customizations instanceof ReadCustomizations ? ProjectSkillsWords.own(customizations.project.skills) : ''}
      />
      <p role="status" className="sr-only">
        {result}
      </p>
    </div>
  );
}
