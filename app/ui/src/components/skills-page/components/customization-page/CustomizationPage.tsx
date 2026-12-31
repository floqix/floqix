import { useCallback, useEffect, useRef, type createRef, type ReactNode, type RefCallback } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { CopyStateIcon } from '@/components/CopyStateIcon';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import { SyncSummary } from '@/components/skills-page/lib/syncSummary';
import { ColumnArea } from '@/lib/columnArea';
import { KeysPressedOutside } from '@/lib/keysPressedOutside';
import { ProjectsTab } from './components/projects-tab/ProjectsTab';

// The page that a skill, an MCP server or a plugin on the Skills page opens in the list's place
// (SkillPage, McpServerPage and PluginPage), as the user picked from a design review: where it is
// (place), its name as the page's heading, what it's for (description) and what you can do with it
// (actions), with why that couldn't be done in red (problem); and under them two tabs. The first,
// which it always opens on, as the user asked, says what it is (detailsTab, its name, and
// children). The other, Projects, has how the copy of it in each project is, and resyncs them
// (copies and onResync; see ProjectsTab), and is marked while one of them needs you. What Floqix
// doesn't copy to your projects has no copies, and so no tabs: the page shows what it is alone.
//
// The way back, over the page, named for the tab of the Skills page it goes back to (back), and
// Escape go back to the list as you left it (onBack). The way back takes the focus as the page
// opens, and what holds the buttons does once the one that had it has gone, as an MCP server's Put
// back does when it's done. scrollerRef gets the element that scrolls the page, for one that scrolls
// to a part of it.
//
// Its look follows a task's page (see TaskEditor): the way back is a quiet button with a chevron
// before it, in a 40px bar across the top, 8px in. Under it, the page scrolls on its own, in the
// panel's column (centre-column), whose whole width it takes, 32px from the bar. The place is in
// 12px medium grey, the name in the pages' 21px semibold heading 6px under it, and the description
// in the chat's reading size in grey, with the buttons 12px under it. The tabs are the app's across
// the top (see TabStyles), 24px under them, as on the Skills page, and what the open one shows 16px
// under those. The mark on Projects is its worst copy's icon, 14px, 6px after the name. Without
// tabs, a hairline is in their place, with what the page shows as far under it.
interface CustomizationPageProps {
  back: string;
  place: string;
  name: string;
  description?: string;
  actions?: ReactNode;
  problem?: string;
  detailsTab: string;
  copies?: ProjectCopy[];
  onResync: (projectIds: number[]) => Promise<ProjectCopy[]>;
  onBack: () => void;
  scrollerRef?: ReturnType<typeof createRef<HTMLDivElement>>;
  children: ReactNode;
}

export function CustomizationPage({
  back,
  place,
  name,
  description,
  actions,
  problem,
  detailsTab,
  copies,
  onResync,
  onBack,
  scrollerRef,
  children,
}: CustomizationPageProps) {
  const pageRef = KeysPressedOutside.useKeysPressedOutside<HTMLElement>(true, handleKeyDown);
  const backRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Whether the focus is in the actions, or was when what had it there went.
  const inActions = useRef(false);
  const summary = new SyncSummary(copies ?? []);
  const marked = summary.needsYou();
  // The element that scrolls the page, which also keeps the column in its place (see
  // ColumnArea.ref).
  const keepScroller = useCallback<RefCallback<HTMLDivElement>>(
    (element) => {
      if (scrollerRef) scrollerRef.current = element;
      return ColumnArea.ref(element);
    },
    [scrollerRef],
  );

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (inActions.current && document.activeElement === document.body) actionsRef.current?.focus({ preventScroll: true });
  });

  function handleBack() {
    onBack();
  }

  function handleActionsFocus() {
    inActions.current = true;
  }

  function handleActionsBlur() {
    inActions.current = false;
  }

  // Escape goes back, wherever you clicked last (see KeysPressedOutside), such as on Cancel in the
  // dialog that Remove opens, unless something on the page took it first, such as its search.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <section ref={pageRef} tabIndex={-1} onKeyDown={(event) => handleKeyDown(event.nativeEvent)} aria-label={name} className="flex h-full min-h-0 flex-col outline-none">
      <div className="flex h-10 shrink-0 items-center pr-4 pl-2">
        <button ref={backRef} type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          {back}
        </button>
      </div>
      <div
        ref={keepScroller}
        className="relative min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column @container flex flex-col gap-6 pt-8 pb-12">
          <header className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <p className="truncate text-small font-medium text-muted-foreground">{place}</p>
              <h1 className="text-heading wrap-anywhere text-foreground">{name}</h1>
            </div>
            {description && <p className="text-reply wrap-anywhere text-muted-foreground">{description}</p>}
            {actions && (
              <div
                ref={actionsRef}
                role="group"
                aria-label="What you can do with it"
                tabIndex={-1}
                onFocus={handleActionsFocus}
                onBlur={handleActionsBlur}
                className="flex flex-wrap items-center gap-1 outline-none"
              >
                {actions}
              </div>
            )}
            {problem && (
              <p role="alert" className="text-caption text-destructive">
                {problem}
              </p>
            )}
          </header>
          {copies ? (
            <Tabs.Root defaultValue="details" className="flex flex-col gap-4">
              <Tabs.List aria-label="What the page shows" className={`w-fit grid-cols-2 ${TabStyles.LIST}`}>
                <Tabs.Trigger value="details" className={`px-3 ${TabStyles.TAB}`}>
                  {detailsTab}
                </Tabs.Trigger>
                <Tabs.Trigger value="projects" aria-label={marked ? `Projects, ${summary.words}` : undefined} className={`px-3 ${TabStyles.TAB}`}>
                  <span className="flex items-center justify-center gap-1.5">
                    Projects
                    {marked && <CopyStateIcon state={summary.state} />}
                  </span>
                </Tabs.Trigger>
              </Tabs.List>
              {/* Each stays as you left it, hidden, while the other is open, searched and
                  filtered. */}
              <Tabs.Content value="details" forceMount className="outline-none data-[state=inactive]:hidden">
                {children}
              </Tabs.Content>
              <Tabs.Content value="projects" forceMount className="outline-none data-[state=inactive]:hidden">
                <ProjectsTab name={name} copies={copies} onResync={onResync} />
              </Tabs.Content>
            </Tabs.Root>
          ) : (
            <div className="border-t border-divider pt-4">{children}</div>
          )}
        </div>
      </div>
    </section>
  );
}
