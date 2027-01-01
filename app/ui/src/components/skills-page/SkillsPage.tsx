import { useRef, useState } from 'react';
import { BookOpen } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { Host, McpServer, Plugin, Project, Skill } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { IdSource } from '@/lib/idSource';
import { HostStatuses } from '@/services/hostStatuses';
import { AddSkillsDialog } from './components/add-skills-dialog/AddSkillsDialog';
import { McpServerList } from './components/McpServerList';
import { McpServerPage } from './components/McpServerPage';
import { PluginList } from './components/PluginList';
import { PluginPage } from './components/PluginPage';
import { RemoveMcpServerDialog } from './components/RemoveMcpServerDialog';
import { SkillPage } from './components/skill-page/SkillPage';
import { SkillRow } from './components/SkillRow';
import { SkillsPageTabs } from './components/SkillsPageTabs';
import { SystemSkills } from './components/SystemSkills';
import { UninstallPluginDialog } from './components/UninstallPluginDialog';
import { CopiedIds } from '../../lib/copiedIds';
import { CustomizationCopies } from './lib/customizationCopies';
import { CustomizationTabs } from './lib/customization-tab/customizationTabs';
import { ListFocus } from './lib/listFocus';
import { McpServerLists } from '../../lib/mcp-server-lists/mcpServerLists';
import { PluginLists } from '../../lib/pluginLists';
import { ProjectCopies } from '../../lib/project-copies/projectCopies';
import { SkillLists } from '../../lib/skillLists';
import { SkillWords } from './lib/skillWords';
import { WindowFocus } from '../../lib/windowFocus';

// The Skills page, which the sidebar's Skills row opens in the panel, in the chat's
// place, with tabs across the top of its list, as the user picked from a design review
// (SkillsPageTabs): Skills, which it opens on, MCP servers and Plugins. Each tab (see
// CustomizationTab) says what it lists under the page's title, and has its own search
// (ToolbarSearch), which keeps its words from one tab to the other.
//
// As the user asked, each tab lists only what you've added or set up yourself, and what
// comes with the app or with Claude Code: never what a project has of its own.
//
// A click on a row opens a page of its own in the list's place, as the user picked from a
// design review (see CustomizationPage): what it is, on the tab it opens on, and on the
// other, how its copy in each of your projects (projects, on hosts) is, with Resync. The way
// back over it, or Escape, goes back to the list as you left it, with the focus on the row,
// and so does removing what it's of, once that's done. Each row says how its copies are too
// (see SyncLabel). They're checked as the page opens, and again as you come back to the
// window, as you may have changed a skill in your editor, or updated a plugin in a terminal,
// meanwhile (see ProjectCopies).
//
// Skills: the skills you've added from your local machine, each a folder with a SKILL.md in
// it, kept in the app's data folder (see SkillsPage.main.ts) and read from their folders
// each time the page opens, and as you come back to the window. They're listed by name
// (SkillRow), and each opens its page (SkillPage), whose Remove asks first and then takes it
// off the list, leaving its folder as it is. Add skills opens the system's folder picker,
// then the dialog that searches the folder picked and lets you choose which of its skills
// to add (AddSkillsDialog). With no skills yet, the page says how to add some. After
// yours come the skills that come with the app, its system skills, folded away under a
// line until you ask for them (SystemSkills); the search finds them too, and their
// pages can't remove them.
//
// MCP servers: the MCP servers Claude has in every session, which claude says as the page
// opens, each connected, failed or waiting for you to sign in (McpServerList, see
// McpServerLists), with those removed, which Claude Code's settings now block, and those
// that come with the app, its system MCP servers, each folded away as the system skills
// are. While one of yours needs a look, its tab has an indicator. Each opens its page
// (McpServerPage), whose Remove asks first, saying what removing it does
// (RemoveMcpServerDialog), and then removes it from Claude Code, for every session; a
// removed one's Put back has Claude Code load it again. Those that come with the app can't
// be removed.
//
// Plugins: the plugins installed in Claude Code, which claude says as the page opens, and as
// you come back to the window, each enabled, disabled or failed (PluginList, see PluginLists),
// with those built into Claude Code folded away as the system skills are. Each opens its page
// (PluginPage), whose Disable or Enable has Claude Code load it or not from now on, and whose
// Uninstall asks first (UninstallPluginDialog), and then uninstalls it from Claude Code. One
// built in can't be uninstalled, and one your organization manages can't be changed.
//
// Its look: with no skills yet, a faint icon over a grey line and a grey button, under a
// hairline. The title is as the app's Performance page has it, in 21px semibold, with a
// line in 13px grey under it, and the search and Add skills at the right end, at the
// title's height, as the user asked, so the line under the title has the room to
// itself, and narrower than 28rem, it goes on under them too. The tabs are 24px under it,
// and the list 16px under them. It all takes the whole width of the panel's column
// (centre-column), as a chat does, and the rows reach 8px past it at both sides, so their
// text lines up with the title.
interface SkillsPageProps {
  projects: Project[];
  hosts: Host[];
}

export function SkillsPage({ projects, hosts }: SkillsPageProps) {
  // The skills in the list, in the order they were added, or undefined until they're
  // read, and the system skills, which come with the app.
  const lists = SkillLists.useSkillLists();
  const skills = lists.skills();
  const system = lists.system();
  // The MCP servers, which claude says as the page opens.
  const mcp = McpServerLists.useMcpServerLists();
  // The plugins, which claude says as the page opens, and as you come back to the window.
  const plugins = PluginLists.usePluginLists();
  const [tab, setTab] = useState(CustomizationTabs.SKILLS);
  // Whether the system skills, the removed MCP servers and the system MCP servers are
  // unfolded: folded each time the page opens, until you ask for them.
  const [systemOpen, setSystemOpen] = useState(false);
  const [removedServersOpen, setRemovedServersOpen] = useState(false);
  const [systemServersOpen, setSystemServersOpen] = useState(false);
  const [builtInPluginsOpen, setBuiltInPluginsOpen] = useState(false);
  const [query, setQuery] = useState('');
  // What tells the skill, the MCP server or the plugin whose page shows in the list's place
  // from the others in its tab: a skill's folder, or the key of either of the others.
  const [openKey, setOpenKey] = useState<string>();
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

  const list = skills ?? [];
  const shown = SkillLists.matching(list, query);
  const systemShown = SkillLists.matching(system, query);
  const openSkill = tab === CustomizationTabs.SKILLS ? [...list, ...system].find((skill) => skill.path === openKey) : undefined;
  const openServer =
    tab === CustomizationTabs.MCP_SERVERS
      ? [...(mcp.servers() ?? []), ...mcp.removed(), ...mcp.system()].find((server) => McpServerLists.keyOf(server) === openKey)
      : undefined;
  const openPlugin =
    tab === CustomizationTabs.PLUGINS ? [...(plugins.yours() ?? []), ...plugins.builtIn()].find((plugin) => PluginLists.keyOf(plugin) === openKey) : undefined;
  const pageOpen = openSkill !== undefined || openServer !== undefined || openPlugin !== undefined;
  // What the page is of has gone, such as a plugin you've uninstalled in a terminal.
  if (openKey !== undefined && !pageOpen) setOpenKey(undefined);

  // The list, for the focus to come back to as a page in its place closes.
  const listRef = useRef<HTMLDivElement>(null);
  ListFocus.useListFocus(listRef, pageOpen);

  const statuses = HostStatuses.useHostStatuses();
  const projectCopies = ProjectCopies.useProjectCopies(window.skills, copiedIdsInTab(), { projects, hosts, statusOf: (id) => statuses.statusOf(id) });
  const copies = new CustomizationCopies(projectCopies, list);
  // What the copies are compared with is read again first, as checking them waits for claude to
  // have said which plugins it has once it's being asked.
  WindowFocus.useWindowFocus(lists.readAgain);
  WindowFocus.useWindowFocus(plugins.check);
  WindowFocus.useWindowFocus(projectCopies.checkAgain);

  // The IDs of what the open tab lists that Floqix copies to your projects. The copies of the
  // others aren't asked about until their tab is open, as checking one takes reading all of it.
  function copiedIdsInTab() {
    const ids = [];
    if (tab === CustomizationTabs.SKILLS) ids.push(...list.map(CopiedIds.ofSkill));
    if (tab === CustomizationTabs.MCP_SERVERS) ids.push(...(mcp.servers() ?? []).map(CopiedIds.ofMcpServer));
    if (tab === CustomizationTabs.PLUGINS) ids.push(...(plugins.yours() ?? []).map(CopiedIds.ofPlugin));
    return ids.filter((id) => id !== undefined);
  }

  async function chooseFolder() {
    const { folder } = await window.skills.chooseFolder();
    if (!folder) return;
    setFolderSearch({ folder, id: searchIdSource.newId() });
    setAddDialogOpen(true);
  }

  function handleTabChange(value: string) {
    const picked = CustomizationTabs.of(value);
    if (picked) setTab(picked);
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

  function handleOpenSkill(skill: Skill) {
    setOpenKey(skill.path);
  }

  function handleOpenServer(server: McpServer) {
    setOpenKey(McpServerLists.keyOf(server));
  }

  function handleOpenPlugin(plugin: Plugin) {
    setOpenKey(PluginLists.keyOf(plugin));
  }

  function handleBack() {
    setOpenKey(undefined);
  }

  function handleRemoveClick(skill: Skill) {
    setRemoving(skill);
    setConfirming(true);
  }

  function handleConfirmRemove() {
    if (removing) lists.remove(removing);
    setConfirming(false);
    setOpenKey(undefined);
  }

  function handleRemoveServerClick(server: McpServer) {
    setRemovingServer(server);
    setConfirmingServer(true);
  }

  // Removes server, once the dialog's Remove is clicked, going back to the list once it's
  // done.
  async function handleRemoveServer(server: McpServer) {
    const change = await mcp.remove(server);
    if (!change.problem) setOpenKey(undefined);
    return change;
  }

  function handlePutBackServer(server: McpServer) {
    return mcp.putBack(server);
  }

  function handlePluginEnabledChange(plugin: Plugin, enabled: boolean) {
    return plugins.setEnabled(plugin, enabled);
  }

  function handleUninstallPluginClick(plugin: Plugin) {
    setUninstallingPlugin(plugin);
    setConfirmingPlugin(true);
  }

  // Uninstalls plugin, once the dialog's Uninstall is clicked, going back to the list once
  // it's done.
  async function handleUninstallPlugin(plugin: Plugin) {
    const change = await plugins.uninstall(plugin);
    if (!change.problem) setOpenKey(undefined);
    return change;
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <>
      {/* The list stays as you left it, hidden, searched and scrolled, while a page shows in
          its place. */}
      <Tabs.Root ref={listRef} hidden={pageOpen} value={tab.value} onValueChange={handleTabChange} className="h-full">
        <div
          ref={ColumnArea.ref}
          className="h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
        >
          <div className="centre-column flex flex-col gap-6 pt-6 pb-8">
            <header className="@container">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
                <h1 className="text-heading text-foreground">Skills</h1>
                <div className="flex items-center gap-1 @md:row-span-2">
                  {(tab !== CustomizationTabs.SKILLS || list.length > 0 || system.length > 0) && (
                    <ToolbarSearch label={tab.searchLabel} query={query} onQueryChange={setQuery} />
                  )}
                  {tab === CustomizationTabs.SKILLS && (
                    <button type="button" onClick={handleAddClick} className={PageButtons.PRIMARY_SM}>
                      Add skills
                    </button>
                  )}
                </div>
                <p className="text-control text-pretty text-muted-foreground @max-md:col-span-2">{tab.line}</p>
              </div>
            </header>
            <div className="flex flex-col gap-4">
              <SkillsPageTabs attention={mcp.attention()} />
              <Tabs.Content value={CustomizationTabs.SKILLS.value} className="flex flex-col gap-6 outline-none">
                {skills && skills.length === 0 && (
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
                      <SkillRow key={skill.path} skill={skill} copies={copies.ofSkill(skill)} onOpen={() => handleOpenSkill(skill)} />
                    ))}
                  </section>
                )}
                {systemShown.length > 0 && <SystemSkills skills={systemShown} open={systemOpen} onOpenChange={setSystemOpen} onOpenSkill={handleOpenSkill} />}
                {query.trim() !== '' && shown.length === 0 && systemShown.length === 0 && (
                  <div className="flex flex-col items-center gap-1 py-12 text-center">
                    <p className="text-control font-medium text-foreground">No skills match.</p>
                    <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
                      Clear search
                    </button>
                  </div>
                )}
              </Tabs.Content>
              <Tabs.Content value={CustomizationTabs.MCP_SERVERS.value} className="flex flex-col gap-6 outline-none">
                <McpServerList
                  servers={mcp.servers()}
                  removed={mcp.removed()}
                  system={mcp.system()}
                  copies={copies}
                  problem={mcp.problem()}
                  query={query}
                  removedOpen={removedServersOpen}
                  systemOpen={systemServersOpen}
                  onRemovedOpenChange={setRemovedServersOpen}
                  onSystemOpenChange={setSystemServersOpen}
                  onOpenServer={handleOpenServer}
                  onClearSearch={handleClearSearch}
                />
              </Tabs.Content>
              <Tabs.Content value={CustomizationTabs.PLUGINS.value} className="flex flex-col gap-6 outline-none">
                <PluginList
                  plugins={plugins.yours()}
                  builtIn={plugins.builtIn()}
                  copies={copies}
                  problem={plugins.problem()}
                  query={query}
                  builtInOpen={builtInPluginsOpen}
                  onBuiltInOpenChange={setBuiltInPluginsOpen}
                  onOpenPlugin={handleOpenPlugin}
                  onClearSearch={handleClearSearch}
                />
              </Tabs.Content>
            </div>
          </div>
        </div>
      </Tabs.Root>
      {openSkill && (
        <SkillPage
          key={openKey}
          skill={openSkill}
          copies={copies.ofSkill(openSkill)}
          onResync={(projectIds) => copies.resyncSkill(openSkill, projectIds)}
          onBack={handleBack}
          onRemove={() => handleRemoveClick(openSkill)}
        />
      )}
      {openServer && (
        <McpServerPage
          key={openKey}
          server={openServer}
          checking={mcp.checking()}
          copies={copies.ofMcpServer(openServer)}
          onResync={(projectIds) => copies.resyncMcpServer(openServer, projectIds)}
          onCheckAgain={mcp.check}
          onRemove={() => handleRemoveServerClick(openServer)}
          onPutBack={() => handlePutBackServer(openServer)}
          onBack={handleBack}
        />
      )}
      {openPlugin && (
        <PluginPage
          key={openKey}
          plugin={openPlugin}
          copies={copies.ofPlugin(openPlugin)}
          onResync={(projectIds) => copies.resyncPlugin(openPlugin, projectIds)}
          onEnabledChange={(enabled) => handlePluginEnabledChange(openPlugin, enabled)}
          onUninstall={() => handleUninstallPluginClick(openPlugin)}
          onBack={handleBack}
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
        title={removing ? SkillWords.removalQuestion(removing) : 'Remove this skill?'}
        description={removing ? SkillWords.removalOutcome(removing) : undefined}
        confirmLabel="Remove"
        onConfirm={handleConfirmRemove}
      />
      <RemoveMcpServerDialog server={removingServer} open={confirmingServer} onOpenChange={setConfirmingServer} onRemove={handleRemoveServer} />
      <UninstallPluginDialog plugin={uninstallingPlugin} open={confirmingPlugin} onOpenChange={setConfirmingPlugin} onUninstall={handleUninstallPlugin} />
    </>
  );
}
