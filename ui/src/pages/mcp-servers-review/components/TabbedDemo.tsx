import { useState } from 'react';
import { BookOpen, Servers } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { PageButtons } from '@/components/skills-page/pageButtons';
import { DemoCatalog } from '../lib/demoCatalog';
import { PickedItem, type Picked } from '../lib/pickedItem';
import { DemoPage } from './DemoPage';
import { DemoSearch } from './DemoSearch';
import { NoMatch } from './NoMatch';
import { PickedDetails } from './PickedDetails';
import { ServerList } from './ServerList';
import { SkillList } from './SkillList';

// Where the tabs go (tabsAt), and how each place lays them out, kept whole for Tailwind
// to find:
// - top: across the top of the list, as the Add a host popup draws its two: 28px tall,
//   13px medium text 12px in, grey until open, then white and near-black, raised by a
//   1px line under it, on a light grey track.
// - left: down the page's left, beside the list, as Settings lists its tabs
//   (SettingsTabs): 150px wide, each a 32px row of 14px medium text 10px in, after a 14px
//   icon, grey until open, then near-black on the 7% tint; pointing at a closed one
//   darkens its text and tints it 4%.
// The dot that says a server needs a look sits 6px after "MCP servers" across the top,
// and 8px after it down the left, the row's own gap.
const LAYOUTS = {
  top: {
    frame: 'flex flex-col gap-4',
    list: 'mx-2 grid w-fit grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5',
    tab: 'h-7 cursor-pointer rounded-md px-3 text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevation-sm data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground',
    dot: 'ml-1.5 inline-block align-middle',
    content: 'flex flex-col gap-6 outline-none',
  },
  left: {
    frame: 'flex items-start gap-4',
    list: 'flex w-[150px] shrink-0 flex-col gap-0.5',
    tab: 'flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-label font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=active]:bg-interactive-active data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:bg-interactive-hover data-[state=inactive]:hover:text-foreground',
    dot: '',
    content: 'flex min-w-0 flex-1 flex-col gap-6 outline-none',
  },
};

// What each tab has the page say under its title, and what its search and its Add say.
const TABS = {
  skills: {
    subtitle: "Skills you've found on this computer, each a folder with a SKILL.md in it.",
    search: 'Search skills',
    add: 'Add skills',
  },
  servers: {
    subtitle: 'MCP servers Claude Code has, from your settings, your projects and your claude.ai account.',
    search: 'Search MCP servers',
    add: 'Add MCP server',
  },
};

// Options A and D: a tab for each kind, Skills and MCP servers, across the top of the
// list or down the page's left (tabsAt), each the page as it is today for its kind: its
// own line under the title, search and Add, yours first, and what comes with Floqix
// folded away at the end. The search keeps its words from one tab to the other. While a
// server of yours needs you to sign in or can't connect, a 6px amber dot after "MCP
// servers" says so, as the needs-input mark on a tab in the sidebar is amber.
interface TabbedDemoProps {
  tabsAt: keyof typeof LAYOUTS;
}

export function TabbedDemo({ tabsAt }: TabbedDemoProps) {
  const [tab, setTab] = useState<keyof typeof TABS>('skills');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Picked | null>(null);
  const [systemSkillsOpen, setSystemSkillsOpen] = useState(false);
  const [systemServersOpen, setSystemServersOpen] = useState(false);

  const layout = LAYOUTS[tabsAt];
  const { skills, systemSkills, servers, systemServers } = DemoCatalog.matching(query);
  // Only the open tab's rows show, and what comes with Floqix only while it's unfolded.
  const shown = PickedItem.shown(
    picked,
    tab === 'skills' ? [...skills, ...(systemSkillsOpen ? systemSkills : [])] : [],
    tab === 'servers' ? [...servers, ...(systemServersOpen ? systemServers : [])] : [],
  );
  const searching = query.trim() !== '';
  // Whether a server of yours needs you to sign in, or can't connect, which a dot on the
  // MCP servers tab says, so it doesn't hide behind the tab.
  const needsALook = DemoCatalog.SERVERS.some((server) => server.status !== 'connected');

  function handleTabChange(value: string) {
    if (value === 'skills' || value === 'servers') setTab(value);
  }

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
    <Tabs.Root value={tab} onValueChange={handleTabChange} orientation={tabsAt === 'top' ? 'horizontal' : 'vertical'}>
      <DemoPage
        subtitle={TABS[tab].subtitle}
        toolbar={
          <>
            <DemoSearch label={TABS[tab].search} query={query} onQueryChange={setQuery} />
            <button type="button" className={PageButtons.PRIMARY_SM}>
              {TABS[tab].add}
            </button>
          </>
        }
        details={shown && <PickedDetails picked={shown} onClose={handleClose} />}
      >
        <div className={layout.frame}>
          <Tabs.List aria-label="What the page lists" className={layout.list}>
            <Tabs.Trigger value="skills" className={layout.tab}>
              {tabsAt === 'left' && <BookOpen size={14} aria-hidden="true" />}
              Skills
            </Tabs.Trigger>
            <Tabs.Trigger value="servers" className={layout.tab}>
              {tabsAt === 'left' && <Servers size={14} aria-hidden="true" />}
              MCP servers
              {needsALook && (
                <>
                  <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full bg-needs-input ${layout.dot}`} />
                  <span className="sr-only">, one needs a look</span>
                </>
              )}
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="skills" className={layout.content}>
            <SkillList
              skills={skills}
              systemSkills={systemSkills}
              picked={shown}
              systemOpen={systemSkillsOpen}
              onSystemOpenChange={setSystemSkillsOpen}
              onPick={handlePick}
            />
            {searching && skills.length === 0 && systemSkills.length === 0 && (
              <NoMatch message="No skills match." onClear={handleClearSearch} />
            )}
          </Tabs.Content>
          <Tabs.Content value="servers" className={layout.content}>
            <ServerList
              servers={servers}
              systemServers={systemServers}
              picked={shown}
              systemOpen={systemServersOpen}
              onSystemOpenChange={setSystemServersOpen}
              onPick={handlePick}
            />
            {searching && servers.length === 0 && systemServers.length === 0 && (
              <NoMatch message="No MCP servers match." onClear={handleClearSearch} />
            )}
          </Tabs.Content>
        </div>
      </DemoPage>
    </Tabs.Root>
  );
}
