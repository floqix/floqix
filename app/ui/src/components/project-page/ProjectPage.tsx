import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { ChevronLeft, Folder } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { PreviousFocus } from '@/components/common/lib/previousFocus';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { PathLine } from '@/components/common/path-line/PathLine';
import type { Host, Project, ProjectFolderSettings } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { KeysPressedOutside } from '@/lib/keysPressedOutside';
import { LocalMachine } from '@/lib/localMachine';
import { ProjectPageTabs } from '@/lib/project-tabs/projectPageTabs';
import type { ProjectTab } from '@/lib/project-tabs/projectTab';
import { ProjectSettingsTab } from './components/ProjectSettingsTab';
import { ProjectSkillsTab } from './components/project-skills-tab/ProjectSkillsTab';

// A project's own page (project, on host unless that's the local machine), as the user picked from a
// design review: it opens once you've created the project, and from Project settings in its ⋮. Under
// its name, where it is and its folder, with New session, which starts one there (onNewSession), it
// has two tabs, and tab says which is open (onTabChange): Skills, with a switch for each of your
// skills, MCP servers and plugins (ProjectSkillsTab, onTurn, and onOpenSkills for the Skills page),
// and Settings, with its name, its folder and its limit, which Save saves (ProjectSettingsTab,
// onSaveSettings). Each stays as you left it while the other is open.
//
// The way back, over the page, named for what it goes back to (back), and Escape go back to where you
// came from, as you left it (onBack), with the focus where it was. The name takes the focus as the
// page opens, so that the keyboard goes on from there and a screen reader says where you are, unless
// it opens on the limit (startsOnLimit), whose number then has the cursor.
//
// Its look is a host's page's: a quiet button with a chevron before it in a 40px bar across the top,
// and under it a page that scrolls on its own, in the panel's column (centre-column), 32px from the
// bar. The name is in the pages' 21px semibold heading, which wraps, 10px after a 20px grey folder,
// over a line in 12px grey with where the project is, truncated past half the line, and its folder,
// as the Projects page has it (see PathLine). New session is at the right of the two. The tabs are
// the app's across the top (see TabStyles), 24px under them, and what the open one shows 20px under
// those. What takes the focus scrolls into view with 96px to spare under it, so that in a low window,
// Save shows too as the page opens on the limit.
interface ProjectPageProps {
  project: Project;
  host?: Host;
  tab: ProjectTab;
  startsOnLimit: boolean;
  back: string;
  onTabChange: (tab: ProjectTab) => void;
  onNewSession: () => void;
  onTurn: (id: string, on: boolean) => void;
  onSaveSettings: (settings: ProjectFolderSettings) => void;
  onOpenSkills: () => void;
  onBack: () => void;
}

export function ProjectPage({
  project,
  host,
  tab,
  startsOnLimit,
  back,
  onTabChange,
  onNewSession,
  onTurn,
  onSaveSettings,
  onOpenSkills,
  onBack,
}: ProjectPageProps) {
  const pageRef = KeysPressedOutside.useKeysPressedOutside<HTMLElement>(true, handleKeyDown);
  const previousFocus = PreviousFocus.usePageFocus();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  // Whether the limit has still to get the cursor, as it does once: when the page shows again from
  // under another, the name takes the focus.
  const toLimit = useRef(startsOnLimit);
  const where = host?.name ?? LocalMachine.NAME;

  useEffect(() => {
    if (toLimit.current) numberRef.current?.focus();
    else headingRef.current?.focus({ preventScroll: true });
    toLimit.current = false;
  }, []);

  // What shows in the page's place is drawn at once, so that what had the focus there is on screen to
  // get it back, unless what shows takes it itself.
  function handleBack() {
    flushSync(onBack);
    if (document.activeElement === document.body) previousFocus.giveBack();
  }

  function handleNewSession() {
    flushSync(onNewSession);
    PreviousFocus.focusPrompt();
  }

  function handleTabChange(name: string) {
    onTabChange(ProjectPageTabs.named(name));
  }

  // Escape goes back, wherever you clicked last (see KeysPressedOutside), unless something on the
  // page took it first, such as the search.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    handleBack();
  }

  return (
    <section ref={pageRef} tabIndex={-1} onKeyDown={(event) => handleKeyDown(event.nativeEvent)} aria-label={project.name} className="flex h-full min-h-0 flex-col outline-none">
      <div className="flex h-10 shrink-0 items-center pr-4 pl-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          <span title={back} className="max-w-60 truncate">
            {back}
          </span>
        </button>
      </div>
      <div
        ref={ColumnArea.ref}
        className="relative min-h-0 flex-1 scroll-pb-24 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column @container flex flex-col gap-6 pt-8 pb-10">
          <header className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex min-w-0 items-start gap-2.5">
                <span className="flex h-[26px] items-center">
                  <Folder size={20} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                </span>
                <h1 ref={headingRef} tabIndex={-1} className="min-w-0 text-heading [overflow-wrap:anywhere] text-foreground outline-none">
                  {project.name}
                </h1>
              </div>
              <p className="flex min-w-0 items-baseline gap-1 text-small text-muted-foreground">
                <span title={where} className="max-w-1/2 shrink-0 truncate">
                  {where}
                </span>
                <span aria-hidden="true">·</span>
                <span className="min-w-0 flex-1">
                  <PathLine path={project.path} />
                </span>
              </p>
            </div>
            <button type="button" onClick={handleNewSession} className={PageButtons.PRIMARY_SM}>
              New session
            </button>
          </header>
          <Tabs.Root value={tab.name} onValueChange={handleTabChange} className="flex flex-col gap-5">
            <Tabs.List aria-label="About the project" className={`w-fit grid-cols-2 ${TabStyles.LIST}`}>
              <Tabs.Trigger value={ProjectPageTabs.SKILLS.name} className={`px-3 ${TabStyles.TAB}`}>
                Skills
              </Tabs.Trigger>
              <Tabs.Trigger value={ProjectPageTabs.SETTINGS.name} className={`px-3 ${TabStyles.TAB}`}>
                Settings
              </Tabs.Trigger>
            </Tabs.List>
            {/* Each stays as you left it, hidden, while the other is open, searched or typed in. */}
            <Tabs.Content value={ProjectPageTabs.SKILLS.name} forceMount tabIndex={-1} className="outline-none data-[state=inactive]:hidden">
              <ProjectSkillsTab project={project} host={host} onTurn={onTurn} onOpenSkills={onOpenSkills} />
            </Tabs.Content>
            <Tabs.Content value={ProjectPageTabs.SETTINGS.name} forceMount tabIndex={-1} className="outline-none data-[state=inactive]:hidden">
              <ProjectSettingsTab project={project} host={host} startsOnLimit={startsOnLimit} numberRef={numberRef} onSave={onSaveSettings} />
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>
    </section>
  );
}
