import { useRef, useState } from 'react';
import { BookOpen } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import type { Host, McpServer, Plugin, Project, Skill } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { IdSource } from '@/lib/idSource';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { AddSkillsDialog } from './components/add-skills-dialog/AddSkillsDialog';
import { McpServerDetails } from './components/McpServerDetails';
import { McpServerList } from './components/McpServerList';
import { PluginDetails } from './components/PluginDetails';
import { PluginList } from './components/PluginList';
import { RemoveMcpServerDialog } from './components/RemoveMcpServerDialog';
import { SkillDetails } from './components/SkillDetails';
import { SkillPage } from './components/skill-page/SkillPage';
import { SkillRow } from './components/SkillRow';
import { SkillsPageTabs } from './components/SkillsPageTabs';
import { SystemSkills } from './components/SystemSkills';
import { UninstallPluginDialog } from './components/UninstallPluginDialog';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { McpServerLists } from './lib/mcpServerLists';
import { PluginLists } from './lib/pluginLists';
import { SkillLists } from './lib/skillLists';
import { PageButtons } from '@/components/common/lib/pageButtons';

// What each tab has the page say under its title, and what its search says.
const TABS = {
  skills: {
    line: "Skills you've found on your local machine, and those in your projects' own .claude/skills.",
    search: 'Search skills',
  },
  servers: {
    line: 'MCP servers Claude has in every session, from your Claude Code settings and your claude.ai account.',
    search: 'Search MCP servers',
  },
  plugins: {
    line: 'Plugins installed in Claude Code, each bringing Claude skills, commands, subagents, hooks or MCP servers.',
    search: 'Search plugins',
  },
};

// What removing skill does, for the dialog that asks first.
function removalWords(skill: Skill) {
  return `It comes off this list. Its folder stays where it is, at ${skill.path}.`;
}

// The Skills page, which the sidebar's Skills row opens in the panel, in the chat's
// place, with tabs across the top of its list, as the user picked from a design review
// (SkillsPageTabs): Skills, which it opens on, MCP servers and Plugins. Each tab says what
// it lists under the page's title, and has its own search (ToolbarSearch), which keeps its
// words from one tab to the other.
//
// Skills: the skills you've found on your local machine, each a folder with a SKILL.md in
// it, kept in the app's data folder (see SkillsPage.main.ts) and read from their folders
// each time the page opens. They're listed by name (SkillRow); a click on one opens its
// details beside the list (SkillDetails), whose Remove asks first and then takes it off
// the list, leaving its folder as it is. Add skills opens the system's folder picker,
// then the dialog that searches the folder picked and lets you choose which of its skills
// to add (AddSkillsDialog). With no skills yet, the page says how to add some. After
// yours come the skills that come with the app, its system skills, folded away under a
// line until you ask for them (SystemSkills); the search finds them too, and their
// details can't remove them.
//
// Beside yours, by name, come the skills in each of your projects' own .claude/skills
// (projects, on the hosts there are, hosts), which Claude Code loads in that project's
// sessions, read where the project is as the page opens. Each ends its row with its
// project's name, as the user picked from a design review, and can't be removed from the
// list, as it's listed because it's in the project.
//
// MCP servers: the MCP servers Claude has in every session, which claude says as the page
// opens, each connected, failed or waiting for you to sign in (McpServerList, see
// McpServerLists), with those removed, which Claude Code's settings now block, and those
// that come with the app, its system MCP servers, each folded away as the system skills
// are. While one of yours needs a look, its tab has an indicator. A click on one opens
// its details beside the list (McpServerDetails), whose Remove asks first, saying what
// removing it does (RemoveMcpServerDialog), and then removes it from Claude Code, for
// every session; a removed one's Put back has Claude Code load it again. Those that come
// with the app can't be removed.
//
// Plugins: the plugins installed in Claude Code, which claude says as the page opens, each
// enabled, disabled or failed (PluginList, see PluginLists), with those built into Claude
// Code folded away as the system skills are. A click on one opens its details beside the
// list (PluginDetails), whose Disable or Enable has Claude Code load it or not from now on,
// and whose Uninstall asks first (UninstallPluginDialog), and then uninstalls it from Claude
// Code. One built in can't be uninstalled, and one your organization manages can't be
// changed.
//
// Its look: with no skills yet, a faint icon over a grey line and a grey button, under a
// hairline. The title is as the app's Performance page has it, in 21px semibold, with a
// line in 13px grey under it, and the search and Add skills at the right end, at the
// title's height, as the user asked, so the line under the title has the room to
// itself, and narrower than 28rem, it goes on under them too. The tabs are 24px under it,
// and the list 16px under them. It all takes the whole width of the panel's column
// (centre-column), as a chat does, and the rows reach 8px past it at both sides, so their
// text lines up with the title. In a window too narrow for both, the details cover the
// list until you close them (see SidePanelRoom).
interface SkillsPageProps {
  hosts: Host[];
  projects: Project[];
}

export function SkillsPage({ hosts, projects }: SkillsPageProps) {
  // The skills in the list, in the order they were added, or undefined until they're
  // read, and the system skills, which come with the app.
  const lists = SkillLists.useSkillLists(projects);
  const skills = lists.skills();
  const projectSkills = lists.projectSkills();
  const system = lists.system();
  // The MCP servers, which claude says as the page opens.
  const mcp = McpServerLists.useMcpServerLists();
  // The plugins, which claude says as the page opens.
  const plugins = PluginLists.usePluginLists();
  const [tab, setTab] = useState<keyof typeof TABS>('skills');
  // Whether the system skills, the removed MCP servers and the system MCP servers are
  // unfolded: folded each time the page opens, until you ask for them.
  const [systemOpen, setSystemOpen] = useState(false);
  const [removedServersOpen, setRemovedServersOpen] = useState(false);
  const [systemServersOpen, setSystemServersOpen] = useState(false);
  const [builtInPluginsOpen, setBuiltInPluginsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string>();
  // Whether the picked skill's page is open in the page's place, and the section it opens
  // at, if any; and Read SKILL.md in its details, for the focus to come back to.
  const [reading, setReading] = useState<{ section?: string }>();
  const readButton = useRef<HTMLButtonElement>(null);
  const [selectedServerKey, setSelectedServerKey] = useState<string>();
  const [selectedPluginKey, setSelectedPluginKey] = useState<string>();
  // The folder being searched, with an ID of its own, so each search starts afresh
  // (searchIdSource), and whether its dialog is open.
  const searchIdSource = IdSource.useIdSource();
  const [folderSearch, setFolderSearch] = useState<{ folder: string; id: number }>();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  // The skill whose Remove was clicked, and whether the dialog asking about it is open;
  // and the same for an MCP server.
  const [removing, setRemoving] = useState<Skill>();
  const [confirming, setConfirming] = useState(false);
  const [removingServer, setRemovingServer] = useState<McpServer>();
  const [confirmingServer, setConfirmingServer] = useState(false);
  const [uninstallingPlugin, setUninstallingPlugin] = useState<Plugin>();
  const [confirmingPlugin, setConfirmingPlugin] = useState(false);
  // The page, and whether it's too narrow for the details beside the list.
  const pageRef = useRef<HTMLDivElement>(null);
  const tooNarrow = SidePanelRoom.useTooNarrow(pageRef);

  const list = skills ?? [];
  const shown = SkillLists.matching([...list, ...projectSkills], query);
  const systemShown = SkillLists.matching(system, query);
  // The details of what's picked stay open only while its tab is, and while it shows: a
  // system skill, or a removed or system MCP server, only while unfolded.
  const selected = tab === 'skills' ? [...shown, ...(systemOpen ? systemShown : [])].find((skill) => SkillLists.keyOf(skill) === selectedKey) : undefined;
  const serversShown = McpServerLists.matching(mcp.servers() ?? [], query);
  const removedServersShown = McpServerLists.matching(mcp.removed(), query);
  const systemServersShown = McpServerLists.matching(mcp.system(), query);
  const selectedServer =
    tab === 'servers'
      ? [...serversShown, ...(removedServersOpen ? removedServersShown : []), ...(systemServersOpen ? systemServersShown : [])].find(
          (server) => McpServerLists.keyOf(server) === selectedServerKey,
        )
      : undefined;
  const pluginsShown = PluginLists.matching(plugins.yours() ?? [], query);
  const builtInPluginsShown = PluginLists.matching(plugins.builtIn(), query);
  const selectedPlugin =
    tab === 'plugins' ? [...pluginsShown, ...(builtInPluginsOpen ? builtInPluginsShown : [])].find((plugin) => PluginLists.keyOf(plugin) === selectedPluginKey) : undefined;

  async function chooseFolder() {
    const { folder } = await window.skills.chooseFolder();
    if (!folder) return;
    setFolderSearch({ folder, id: searchIdSource.newId() });
    setAddDialogOpen(true);
  }

  function handleTabChange(value: string) {
    if (value === 'skills' || value === 'servers' || value === 'plugins') setTab(value);
  }

  function handleAddClick() {
    chooseFolder().catch((error: unknown) => console.error("Couldn't open the folder picker:", error));
  }

  function handleAdd(found: Skill[]) {
    lists.add(found);
    setAddDialogOpen(false);
    setQuery('');
  }

  function handleChooseAnother() {
    setAddDialogOpen(false);
    handleAddClick();
  }

  // The project skill is in, with the host that project is on, when it's a project skill.
  function projectOf(skill: Skill) {
    const project = projects.find((each) => each.id === skill.projectId);
    if (!project) return undefined;
    return { project, host: hosts.find((host) => host.id === project.hostId) };
  }

  // One of your personal skills with the same name as the project skill skill, which
  // Claude Code loads in its place, as a personal skill comes before a project's.
  function shadowing(skill: Skill) {
    if (skill.projectId === undefined) return undefined;
    return list.find((each) => each.scope === 'personal' && each.name === skill.name);
  }

  function handleSelect(key: string) {
    setReading(undefined);
    setSelectedKey(selected && key === SkillLists.keyOf(selected) ? undefined : key);
  }

  function handleSelectServer(server: McpServer) {
    const key = McpServerLists.keyOf(server);
    setSelectedServerKey(selectedServer && McpServerLists.keyOf(selectedServer) === key ? undefined : key);
  }

  function handleRemoveClick(skill: Skill) {
    setRemoving(skill);
    setConfirming(true);
  }

  function handleConfirmRemove() {
    if (removing) lists.remove(removing);
    setConfirming(false);
    setReading(undefined);
  }

  function handleRead(section?: string) {
    setReading({ section });
  }

  // Back from the skill's page to the list and its details as you left them, with the
  // focus on Read SKILL.md, once they show again.
  function handleBackFromPage() {
    setReading(undefined);
    requestAnimationFrame(() => readButton.current?.focus());
  }

  function handleRemoveServerClick(server: McpServer) {
    setRemovingServer(server);
    setConfirmingServer(true);
  }

  // Removes server, once the dialog's Remove is clicked, closing its details once it's
  // done.
  async function handleRemoveServer(server: McpServer) {
    const change = await mcp.remove(server);
    if (!change.problem) setSelectedServerKey(undefined);
    return change;
  }

  function handlePutBackServer(server: McpServer) {
    return mcp.putBack(server);
  }

  function handleSelectPlugin(plugin: Plugin) {
    const key = PluginLists.keyOf(plugin);
    setSelectedPluginKey(selectedPlugin && PluginLists.keyOf(selectedPlugin) === key ? undefined : key);
  }

  function handlePluginEnabledChange(plugin: Plugin, enabled: boolean) {
    return plugins.setEnabled(plugin, enabled);
  }

  function handleUninstallPluginClick(plugin: Plugin) {
    setUninstallingPlugin(plugin);
    setConfirmingPlugin(true);
  }

  // Uninstalls plugin, once the dialog's Uninstall is clicked, closing its details once
  // it's done.
  async function handleUninstallPlugin(plugin: Plugin) {
    const change = await plugins.uninstall(plugin);
    if (!change.problem) setSelectedPluginKey(undefined);
    return change;
  }

  function handleClearSearch() {
    setQuery('');
  }

  const readSkill = reading && selected && !selected.missing ? selected : undefined;

  return (
    <>
      {/* The list and its details stay as you left them, hidden, while a skill's page shows
          in their place. */}
      <Tabs.Root ref={pageRef} hidden={readSkill !== undefined} value={tab} onValueChange={handleTabChange} className="relative flex h-full min-h-0">
        {/* The list sits in a column that stays where it is in the window as the details
            beside it open, close or change width (see ColumnArea.ref). */}
        <div
          ref={ColumnArea.ref}
          inert={tooNarrow && (selected !== undefined || selectedServer !== undefined || selectedPlugin !== undefined)}
          className="min-w-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
        >
          <div className="centre-column flex flex-col gap-6 pt-6 pb-8">
            <header className="@container">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
                <h1 className="text-heading text-foreground">Skills</h1>
                <div className="flex items-center gap-1 @md:row-span-2">
                  {(tab !== 'skills' || list.length > 0 || projectSkills.length > 0 || system.length > 0) && (
                    <ToolbarSearch label={TABS[tab].search} query={query} onQueryChange={setQuery} />
                  )}
                  {tab === 'skills' && (
                    <button type="button" onClick={handleAddClick} className={PageButtons.PRIMARY_SM}>
                      Add skills
                    </button>
                  )}
                </div>
                <p className="text-control text-pretty text-muted-foreground @max-md:col-span-2">{TABS[tab].line}</p>
              </div>
            </header>
            <div className="flex flex-col gap-4">
              <SkillsPageTabs attention={mcp.attention()} />
              <Tabs.Content value="skills" className="flex flex-col gap-6 outline-none">
                {skills && skills.length === 0 && projectSkills.length === 0 && (
                  <div className="flex flex-col items-center gap-3 border-t border-border pt-12 pb-8 text-center">
                    <BookOpen size={20} aria-hidden="true" className="text-passive" />
                    <p className="max-w-[46ch] text-control text-muted-foreground">
                      No skills yet. Add skills searches a folder you pick for skill folders, and you choose which to add.
                    </p>
                    <button type="button" onClick={handleAddClick} className={PageButtons.SECONDARY_SM}>
                      Add skills
                    </button>
                  </div>
                )}
                {shown.length > 0 && (
                  <section aria-label="Your skills" className="-mx-2 flex flex-col gap-0.5">
                    {shown.map((skill) => (
                      <SkillRow
                        key={SkillLists.keyOf(skill)}
                        skill={skill}
                        project={projectOf(skill)}
                        selected={selected !== undefined && SkillLists.keyOf(skill) === SkillLists.keyOf(selected)}
                        onSelect={() => handleSelect(SkillLists.keyOf(skill))}
                      />
                    ))}
                  </section>
                )}
                {systemShown.length > 0 && (
                  <SystemSkills
                    skills={systemShown}
                    open={systemOpen}
                    selectedPath={selected && SkillLists.keyOf(selected)}
                    onOpenChange={setSystemOpen}
                    onSelect={handleSelect}
                  />
                )}
                {query.trim() !== '' && shown.length === 0 && systemShown.length === 0 && (
                  <div className="flex flex-col items-center gap-1 py-12 text-center">
                    <p className="text-control font-medium text-foreground">No skills match.</p>
                    <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
                      Clear search
                    </button>
                  </div>
                )}
              </Tabs.Content>
              <Tabs.Content value="servers" className="flex flex-col gap-6 outline-none">
                <McpServerList
                  servers={mcp.servers()}
                  removed={mcp.removed()}
                  system={mcp.system()}
                  problem={mcp.problem()}
                  query={query}
                  selectedKey={selectedServer ? McpServerLists.keyOf(selectedServer) : undefined}
                  removedOpen={removedServersOpen}
                  systemOpen={systemServersOpen}
                  onRemovedOpenChange={setRemovedServersOpen}
                  onSystemOpenChange={setSystemServersOpen}
                  onSelect={handleSelectServer}
                  onClearSearch={handleClearSearch}
                />
              </Tabs.Content>
              <Tabs.Content value="plugins" className="flex flex-col gap-6 outline-none">
                <PluginList
                  plugins={plugins.yours()}
                  builtIn={plugins.builtIn()}
                  problem={plugins.problem()}
                  query={query}
                  selectedKey={selectedPlugin ? PluginLists.keyOf(selectedPlugin) : undefined}
                  builtInOpen={builtInPluginsOpen}
                  onBuiltInOpenChange={setBuiltInPluginsOpen}
                  onSelect={handleSelectPlugin}
                  onClearSearch={handleClearSearch}
                />
              </Tabs.Content>
            </div>
          </div>
        </div>
        {selected && (
          <SkillDetails
            key={SkillLists.keyOf(selected)}
            skill={selected}
            project={projectOf(selected)}
            shadowedBy={shadowing(selected)}
            covering={tooNarrow}
            readButton={readButton}
            onRead={handleRead}
            onClose={() => setSelectedKey(undefined)}
            onRemove={() => handleRemoveClick(selected)}
          />
        )}
        {selectedServer && (
          <McpServerDetails
            key={McpServerLists.keyOf(selectedServer)}
            server={selectedServer}
            covering={tooNarrow}
            checking={mcp.checking()}
            onCheckAgain={mcp.check}
            onRemove={() => handleRemoveServerClick(selectedServer)}
            onPutBack={() => handlePutBackServer(selectedServer)}
            onClose={() => setSelectedServerKey(undefined)}
          />
        )}
        {selectedPlugin && (
          <PluginDetails
            key={PluginLists.keyOf(selectedPlugin)}
            plugin={selectedPlugin}
            covering={tooNarrow}
            onEnabledChange={(enabled) => handlePluginEnabledChange(selectedPlugin, enabled)}
            onUninstall={() => handleUninstallPluginClick(selectedPlugin)}
            onClose={() => setSelectedPluginKey(undefined)}
          />
        )}
        {folderSearch && (
          <AddSkillsDialog
            key={folderSearch.id}
            open={addDialogOpen}
            folder={folderSearch.folder}
            added={list}
            onClose={() => setAddDialogOpen(false)}
            onAdd={handleAdd}
            onChooseAnother={handleChooseAnother}
          />
        )}
        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title={`Remove ${removing?.name ?? 'this skill'} from Skills?`}
          description={removing ? removalWords(removing) : undefined}
          confirmLabel="Remove"
          onConfirm={handleConfirmRemove}
        />
        <RemoveMcpServerDialog server={removingServer} open={confirmingServer} onOpenChange={setConfirmingServer} onRemove={handleRemoveServer} />
        <UninstallPluginDialog plugin={uninstallingPlugin} open={confirmingPlugin} onOpenChange={setConfirmingPlugin} onUninstall={handleUninstallPlugin} />
      </Tabs.Root>
      {readSkill && (
        <SkillPage
          key={SkillLists.keyOf(readSkill)}
          skill={readSkill}
          project={projectOf(readSkill)}
          startAt={reading?.section}
          onBack={handleBackFromPage}
          onRemove={() => handleRemoveClick(readSkill)}
        />
      )}
    </>
  );
}
